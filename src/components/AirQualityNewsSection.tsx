"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Newspaper, RefreshCw, AlertCircle, Globe, MapPin } from "lucide-react";
import { filterNewsByCategory } from "@/services/newsService";
import { NewsArticle, NewsCategory, NewsResponse } from "@/types/airQuality";
import { NewsFeedList } from "./NewsFeedList";

interface AirQualityNewsSectionProps {
  locationName: string;
  countryName?: string;
}

const CATEGORY_FILTERS: readonly { id: NewsCategory | "all"; label: string }[] = [
  { id: "all", label: "All Coverage" },
  { id: "AQI", label: "AQI & Alerts" },
  { id: "Pollution", label: "Urban Pollution" },
  { id: "Health", label: "Respiratory Health" },
  { id: "Policy", label: "Clean-Air Policy" },
];

/**
 * Displays location-aware local and global air quality dispatches with topic filtering,
 * skeleton loading states, and error recovery.
 */
export const AirQualityNewsSection: React.FC<AirQualityNewsSectionProps> = ({
  locationName,
  countryName,
}) => {
  const locationKey = `${locationName}|${countryName || ""}`;
  const [localNews, setLocalNews] = useState<NewsArticle[]>([]);
  const [globalNews, setGlobalNews] = useState<NewsArticle[]>([]);
  const [sourceLabel, setSourceLabel] = useState<string>("");
  const [fetchedKey, setFetchedKey] = useState<string>("");
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | "all">("all");

  const isLoading = isRefreshing || fetchedKey !== locationKey;

  const loadNewsPayload = useCallback(async (city: string, country?: string) => {
    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (country) params.set("country", country);

    const res = await fetch(`/api/news?${params.toString()}`);
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(
        errBody.error || `Failed to load air quality news (status ${res.status})`
      );
    }
    const data: NewsResponse = await res.json();
    return {
      localNews: data.localNews || [],
      globalNews: data.globalNews || [],
      sourceLabel:
        data.source === "rss_fallback"
          ? "Live RSS Feed"
          : data.source === "gnews"
          ? "GNews Live Wire"
          : "NewsAPI Live Wire",
    };
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    setErrorMessage(null);
    try {
      const result = await loadNewsPayload(locationName, countryName);
      setLocalNews(result.localNews);
      setGlobalNews(result.globalNews);
      setSourceLabel(result.sourceLabel);
      setFetchedKey(locationKey);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Unable to connect to air quality news feed."
      );
    } finally {
      setIsRefreshing(false);
    }
  }, [loadNewsPayload, locationName, countryName, locationKey]);

  useEffect(() => {
    let isCancelled = false;

    loadNewsPayload(locationName, countryName)
      .then((result) => {
        if (isCancelled) return;
        setLocalNews(result.localNews);
        setGlobalNews(result.globalNews);
        setSourceLabel(result.sourceLabel);
        setErrorMessage(null);
      })
      .catch((err: unknown) => {
        if (isCancelled) return;
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Unable to connect to air quality news feed."
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setFetchedKey(locationKey);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [loadNewsPayload, locationName, countryName, locationKey]);

  const filteredLocal = filterNewsByCategory(localNews, selectedCategory);
  const filteredGlobal = filterNewsByCategory(globalNews, selectedCategory);

  return (
    <div className="space-y-6">
      {/* Section Header & Topic Controls */}
      <div className="bg-[#1C2E27]/60 backdrop-blur-md rounded-2xl border border-[#2F4A3F]/80 p-5 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <Newspaper className="h-5 w-5 text-[#94AE9F]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#DCE7DF] tracking-tight">
              Local &amp; Global Air Quality Dispatch
            </h2>
            {sourceLabel && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#0F1A16]/80 text-[#94AE9F] border border-[#2F4A3F]">
                <Globe className="h-3 w-3" aria-hidden="true" />
                {sourceLabel}
              </span>
            )}
          </div>
          <p className="text-xs text-[#94AE9F] mt-1">
            Regional alerts for <strong className="text-[#DCE7DF]">{locationName}</strong> alongside global urban smog &amp; clean-air reporting
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter air quality news by topic"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORY_FILTERS.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94AE9F] ${
                    active
                      ? "bg-[#2F4A3F] text-[#DCE7DF] border-[#94AE9F] shadow-[0_0_12px_rgba(148,174,159,0.2)]"
                      : "bg-[#0F1A16]/75 text-[#94AE9F] border-[#2F4A3F] hover:border-[#94AE9F]/70 hover:text-[#DCE7DF]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isLoading}
            aria-label="Refresh air quality news"
            className="px-3 py-1.5 rounded-full border border-[#2F4A3F] bg-[#0F1A16]/80 text-[#DCE7DF] hover:border-[#94AE9F] text-xs font-medium flex items-center gap-1.5 transition-all disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94AE9F]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#94AE9F] ${isLoading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Error State */}
      {errorMessage && (
        <div
          role="alert"
          className="p-5 rounded-2xl bg-rose-950/60 border border-rose-500/45 text-rose-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs backdrop-blur-md"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className="px-3.5 py-1.5 rounded-lg bg-rose-600 text-white font-semibold hover:bg-rose-500 transition-colors self-start sm:self-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94AE9F]"
          >
            Retry
          </button>
        </div>
      )}

      {/* 1. Local Air Quality News */}
      <NewsFeedList
        headingId="local-news-heading"
        headingIcon={<MapPin className="h-4 w-4" />}
        title={`Local Air Quality News — ${locationName}`}
        articles={filteredLocal}
        isLoading={isLoading}
        hasError={Boolean(errorMessage)}
        emptyMessage={`No recent local air quality news found for ${locationName}.`}
        skeletonCount={3}
        loadingLabel={`Loading local air quality news for ${locationName}`}
        selectedCategory={selectedCategory}
        onResetCategory={() => setSelectedCategory("all")}
      />

      <div className="border-t border-[#2F4A3F]/60" aria-hidden="true" />

      {/* 2. Global Air Quality News */}
      <NewsFeedList
        headingId="global-news-heading"
        headingIcon={<Globe className="h-4 w-4" />}
        title="Global Air Quality News"
        articles={filteredGlobal}
        isLoading={isLoading}
        hasError={Boolean(errorMessage)}
        emptyMessage="No global air quality news articles found for this filter."
        skeletonCount={6}
        loadingLabel="Loading global air quality news"
        selectedCategory={selectedCategory}
        onResetCategory={() => setSelectedCategory("all")}
      />
    </div>
  );
};
