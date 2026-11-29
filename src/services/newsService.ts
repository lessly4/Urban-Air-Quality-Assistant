import { CACHE_CONFIG, NEWS_CONFIG } from "../config/constants";
import { NewsArticle, NewsCategory, NewsResponse } from "../types/airQuality";

/**
 * Validates that an external article link strictly uses http: or https:
 * and rejects potentially dangerous protocols such as javascript: or data:.
 */
export function sanitizeArticleUrl(rawUrl: string): string | null {
  if (!rawUrl || typeof rawUrl !== "string") {
    return null;
  }
  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Decodes common XML/HTML entities found in RSS feeds and news excerpts.
 */
export function decodeHtmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}

/**
 * Strips HTML markup and collapses repeated whitespace into plain editorial copy.
 */
export function stripHtmlTags(html: string): string {
  return decodeHtmlEntities(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Maps an article's title and summary to an air-quality topic category.
 */
export function classifyNewsCategory(title: string, description: string): NewsCategory {
  const combined = `${title} ${description}`.toLowerCase();
  if (
    /\b(health|asthma|lung|respiratory|hospital|cardiovascular|children|who)\b/.test(
      combined
    )
  ) {
    return "Health";
  }
  if (
    /\b(policy|government|ban|law|regulation|initiative|epa|standard|clean air act|subsidy|ev|transit)\b/.test(
      combined
    )
  ) {
    return "Policy";
  }
  if (/\b(aqi|index|pm2\.5|pm10|forecast|alert|level|hazardous)\b/.test(combined)) {
    return "AQI";
  }
  return "Pollution";
}

/**
 * Formats API and RSS search queries for both global coverage and city-specific news.
 */
export function buildNewsQueries(
  city?: string,
  country?: string,
  globalOverride?: string
): {
  globalQuery: string;
  globalRssQuery: string;
  activeCity: string;
  localQuery: string;
  localRssQuery: string;
} {
  const activeCity = (city || "").trim();
  const cleanCountry = (country || "").trim();
  const globalQuery = (globalOverride || "").trim() || NEWS_CONFIG.defaultGlobalQuery;

  return {
    globalQuery,
    globalRssQuery: NEWS_CONFIG.defaultGlobalRssQuery,
    activeCity,
    localQuery: activeCity
      ? `"${activeCity}" ("air quality" OR "air pollution" OR smog OR PM2.5 OR AQI)`
      : "",
    localRssQuery: activeCity
      ? `${activeCity}${cleanCountry ? ` ${cleanCountry}` : ""} ("air quality" OR "air pollution" OR smog OR PM2.5)`
      : "",
  };
}

/**
 * Filters a list of news articles by the chosen topic pill (`"all"` returns unfiltered list).
 */
export function filterNewsByCategory(
  articles: NewsArticle[],
  category: NewsCategory | "all"
): NewsArticle[] {
  if (category === "all") {
    return articles;
  }
  return articles.filter((article) => article.category === category);
}

/**
 * Sorts news articles by a combination of publication recency and domain keyword relevance.
 */
export function sortArticlesByRelevanceAndDate(articles: NewsArticle[]): NewsArticle[] {
  return [...articles].sort((a, b) => {
    const aText = `${a.title} ${a.description}`.toLowerCase();
    const bText = `${b.title} ${b.description}`.toLowerCase();

    const aScore = NEWS_CONFIG.relevanceKeywords.reduce(
      (acc, kw) => (aText.includes(kw) ? acc + 1 : acc),
      0
    );
    const bScore = NEWS_CONFIG.relevanceKeywords.reduce(
      (acc, kw) => (bText.includes(kw) ? acc + 1 : acc),
      0
    );

    const aTime = new Date(a.publishedAt).getTime() || 0;
    const bTime = new Date(b.publishedAt).getTime() || 0;

    const aRank = aTime + aScore * 3_600_000;
    const bRank = bTime + bScore * 3_600_000;
    return bRank - aRank;
  });
}

function extractXmlTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match ? match[1].trim() : "";
}

/**
 * Parses a Google News RSS XML string into validated `NewsArticle` records.
 */
export function parseRssFeedXml(xml: string, prefix: string): NewsArticle[] {
  const itemMatches = xml.match(/<item>([\s\S]*?)<\/item>/gi) || [];
  const articles: NewsArticle[] = [];

  for (let idx = 0; idx < Math.min(itemMatches.length, NEWS_CONFIG.maxRssItemsToScan); idx++) {
    const block = itemMatches[idx];
    const rawTitle = stripHtmlTags(extractXmlTag(block, "title"));
    const safeUrl = sanitizeArticleUrl(decodeHtmlEntities(extractXmlTag(block, "link")));
    const pubDate = extractXmlTag(block, "pubDate");
    const sourceTag = stripHtmlTags(extractXmlTag(block, "source"));
    const rawDesc = stripHtmlTags(extractXmlTag(block, "description"));

    if (!rawTitle || !safeUrl) {
      continue;
    }

    let cleanTitle = rawTitle;
    let sourceName = sourceTag || "Global Environmental Desk";
    const dashIndex = rawTitle.lastIndexOf(" - ");
    if (dashIndex > 15) {
      cleanTitle = rawTitle.slice(0, dashIndex).trim();
      if (!sourceTag) {
        sourceName = rawTitle.slice(dashIndex + 3).trim();
      }
    }

    const cleanDesc =
      rawDesc && rawDesc !== cleanTitle
        ? rawDesc.slice(0, 220)
        : `Coverage from ${sourceName} on urban air quality, particulate trends, and public health.`;

    const parsedDate = pubDate ? new Date(pubDate) : new Date();
    const isoDate = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    articles.push({
      id: `${prefix}-rss-${idx}-${Buffer.from(safeUrl).toString("base64").slice(0, 12)}`,
      title: cleanTitle,
      description: cleanDesc,
      url: safeUrl,
      imageUrl: null,
      source: sourceName,
      publishedAt: isoDate,
      category: classifyNewsCategory(cleanTitle, cleanDesc),
    });
  }

  return articles;
}

async function fetchFromGNews(
  query: string,
  apiKey: string,
  prefix: string,
  fetchFn: typeof fetch
): Promise<NewsArticle[]> {
  const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(
    query
  )}&lang=en&max=${NEWS_CONFIG.maxArticlesPerFeed}&sortby=publishedAt&apikey=${encodeURIComponent(
    apiKey
  )}`;

  const res = await fetchFn(url, { next: { revalidate: CACHE_CONFIG.serverNewsRevalidateSec } });
  if (!res.ok) {
    throw new Error(`GNews API failed with status ${res.status}`);
  }

  const data = (await res.json()) as { articles?: Array<Record<string, unknown>> };
  const rawArticles = Array.isArray(data?.articles) ? data.articles : [];
  const parsed: NewsArticle[] = [];

  for (let idx = 0; idx < rawArticles.length; idx++) {
    const item = rawArticles[idx];
    const safeUrl = sanitizeArticleUrl(String(item?.url || ""));
    if (!item?.title || !safeUrl) continue;

    const title = String(item.title);
    const description = String(item.description || item.content || "").slice(0, 240);
    const sourceObj = item.source as { name?: string } | undefined;

    parsed.push({
      id: `${prefix}-gnews-${idx}-${Buffer.from(safeUrl).toString("base64").slice(0, 12)}`,
      title,
      description:
        description || "Read the full report for updated regional air quality insights.",
      url: safeUrl,
      imageUrl: null,
      source: sourceObj?.name ? String(sourceObj.name) : "Global News",
      publishedAt: item.publishedAt
        ? new Date(String(item.publishedAt)).toISOString()
        : new Date().toISOString(),
      category: classifyNewsCategory(title, description),
    });
  }

  return parsed;
}

async function fetchFromNewsApi(
  query: string,
  apiKey: string,
  prefix: string,
  fetchFn: typeof fetch
): Promise<NewsArticle[]> {
  const url = `https://newsapi.org/v2/everything?q=${encodeURIComponent(
    query
  )}&language=en&sortBy=publishedAt&pageSize=${NEWS_CONFIG.maxArticlesPerFeed}&apiKey=${encodeURIComponent(
    apiKey
  )}`;

  const res = await fetchFn(url, { next: { revalidate: CACHE_CONFIG.serverNewsRevalidateSec } });
  if (!res.ok) {
    throw new Error(`NewsAPI failed with status ${res.status}`);
  }

  const data = (await res.json()) as { articles?: Array<Record<string, unknown>> };
  const rawArticles = Array.isArray(data?.articles) ? data.articles : [];
  const parsed: NewsArticle[] = [];

  for (let idx = 0; idx < rawArticles.length; idx++) {
    const item = rawArticles[idx];
    const safeUrl = sanitizeArticleUrl(String(item?.url || ""));
    if (!item?.title || String(item.title) === "[Removed]" || !safeUrl) continue;

    const title = String(item.title);
    const description = String(item.description || "").slice(0, 240);
    const sourceObj = item.source as { name?: string } | undefined;

    parsed.push({
      id: `${prefix}-newsapi-${idx}-${Buffer.from(safeUrl).toString("base64").slice(0, 12)}`,
      title,
      description:
        description || "Read the full report for updated regional air quality insights.",
      url: safeUrl,
      imageUrl: null,
      source: sourceObj?.name ? String(sourceObj.name) : "NewsWire",
      publishedAt: item.publishedAt
        ? new Date(String(item.publishedAt)).toISOString()
        : new Date().toISOString(),
      category: classifyNewsCategory(title, description),
    });
  }

  return parsed;
}

async function fetchFromGoogleNewsRss(
  query: string,
  prefix: string,
  fetchFn: typeof fetch
): Promise<NewsArticle[]> {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(
    query
  )}&hl=en-US&gl=US&ceid=US:en`;

  const res = await fetchFn(url, {
    next: { revalidate: CACHE_CONFIG.serverNewsRevalidateSec },
    headers: {
      "User-Agent": "UrbanAirQualityAssistant/1.0",
    },
  });

  if (!res.ok) {
    throw new Error(`RSS feed failed with status ${res.status}`);
  }

  const xml = await res.text();
  return parseRssFeedXml(xml, prefix);
}

async function fetchSingleFeed(
  query: string,
  rssFallbackQuery: string,
  prefix: string,
  options: { gnewsKey?: string; newsApiKey?: string; fetchFn: typeof fetch }
): Promise<{ articles: NewsArticle[]; source: "gnews" | "newsapi" | "rss_fallback" }> {
  let articles: NewsArticle[] = [];
  let source: "gnews" | "newsapi" | "rss_fallback" = "rss_fallback";

  if (options.gnewsKey) {
    try {
      articles = await fetchFromGNews(query, options.gnewsKey, prefix, options.fetchFn);
      source = "gnews";
    } catch (err) {
      console.warn(`GNews fetch failed (${prefix}), falling back to RSS:`, err);
    }
  } else if (options.newsApiKey) {
    try {
      articles = await fetchFromNewsApi(query, options.newsApiKey, prefix, options.fetchFn);
      source = "newsapi";
    } catch (err) {
      console.warn(`NewsAPI fetch failed (${prefix}), falling back to RSS:`, err);
    }
  }

  if (articles.length === 0) {
    articles = await fetchFromGoogleNewsRss(rssFallbackQuery, prefix, options.fetchFn);
    source = "rss_fallback";
  }

  return {
    articles: sortArticlesByRelevanceAndDate(articles).slice(
      0,
      NEWS_CONFIG.maxArticlesPerFeed
    ),
    source,
  };
}

/**
 * Fetches both local city-scoped air quality news (when a city is given) and
 * global air quality coverage, automatically falling back to public RSS when
 * no external News API key is configured.
 */
export async function fetchGlobalAndLocalNews(params: {
  city?: string;
  country?: string;
  globalQueryOverride?: string;
  gnewsKey?: string;
  newsApiKey?: string;
  fetchFn?: typeof fetch;
}): Promise<NewsResponse> {
  const fetchFn = params.fetchFn || fetch;
  const queries = buildNewsQueries(params.city, params.country, params.globalQueryOverride);

  const [globalResult, localResult] = await Promise.all([
    fetchSingleFeed(queries.globalQuery, queries.globalRssQuery, "global", {
      gnewsKey: params.gnewsKey,
      newsApiKey: params.newsApiKey,
      fetchFn,
    }),
    queries.activeCity
      ? fetchSingleFeed(queries.localQuery, queries.localRssQuery, "local", {
          gnewsKey: params.gnewsKey,
          newsApiKey: params.newsApiKey,
          fetchFn,
        }).catch((err) => {
          console.warn(`Local news fetch failed for ${queries.activeCity}:`, err);
          return { articles: [] as NewsArticle[], source: "rss_fallback" as const };
        })
      : Promise.resolve({ articles: [] as NewsArticle[], source: "rss_fallback" as const }),
  ]);

  return {
    localNews: localResult.articles,
    globalNews: globalResult.articles,
    locationName: queries.activeCity || undefined,
    source: globalResult.source,
    fetchedAt: new Date().toISOString(),
  };
}
