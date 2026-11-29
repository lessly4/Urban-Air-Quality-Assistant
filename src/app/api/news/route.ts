import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { CACHE_CONFIG, NEWS_CONFIG } from "@/config/constants";
import { fetchGlobalAndLocalNews } from "@/services/newsService";
import { NewsResponseSchema } from "@/types/airQuality";
import { newsRateLimiter, getClientIp } from "@/utils/rateLimiter";

const NewsQuerySchema = z.object({
  q: z.string().trim().max(120).optional().default(NEWS_CONFIG.defaultGlobalQuery),
  city: z.string().trim().max(80).optional(),
  country: z.string().trim().max(80).optional(),
  location: z.string().trim().max(100).optional(),
});

/**
 * `GET /api/news` route handler.
 * Validates query parameters with Zod, applies per-IP sliding-window rate limiting,
 * fetches local and global air quality articles server-side with automatic RSS fallback,
 * and emits edge cache headers.
 */
export async function GET(request: NextRequest) {
  const clientIp = getClientIp(request.headers);
  const rateLimit = newsRateLimiter.check(clientIp);

  if (!rateLimit.success) {
    return NextResponse.json(
      {
        error: "Too many requests. Please slow down.",
        retryAfter: Math.ceil(rateLimit.resetInMs / 1000),
      },
      {
        status: 429,
        headers: {
          "Retry-After": Math.ceil(rateLimit.resetInMs / 1000).toString(),
          "X-RateLimit-Limit": rateLimit.limit.toString(),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  try {
    const rawQuery = request.nextUrl.searchParams.get("q") || undefined;
    const rawCity = request.nextUrl.searchParams.get("city") || undefined;
    const rawCountry = request.nextUrl.searchParams.get("country") || undefined;
    const rawLocation = request.nextUrl.searchParams.get("location") || undefined;

    const validation = NewsQuerySchema.safeParse({
      q: rawQuery,
      city: rawCity,
      country: rawCountry,
      location: rawLocation,
    });

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid news query parameter", details: validation.error.format() },
        { status: 400 }
      );
    }

    const { q: globalQuery, city, country, location } = validation.data;
    const activeCity = (city || location || "").trim();

    const responseData = await fetchGlobalAndLocalNews({
      city: activeCity,
      country,
      globalQueryOverride: globalQuery,
      gnewsKey: process.env.GNEWS_API_KEY?.trim(),
      newsApiKey: process.env.NEWS_API_KEY?.trim(),
    });

    const payload = NewsResponseSchema.parse(responseData);

    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": `public, s-maxage=${CACHE_CONFIG.serverNewsRevalidateSec}, stale-while-revalidate=${CACHE_CONFIG.serverNewsStaleWhileRevalidateSec}`,
        "X-RateLimit-Limit": rateLimit.limit.toString(),
        "X-RateLimit-Remaining": rateLimit.remaining.toString(),
      },
    });
  } catch (error: unknown) {
    const err = error as { digest?: string; name?: string };
    if (err?.digest === "NEXT_PRERENDER_INTERRUPTED" || err?.name === "DynamicServerError") {
      throw error;
    }
    console.error("News API route error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve global air quality news" },
      { status: 500 }
    );
  }
}
