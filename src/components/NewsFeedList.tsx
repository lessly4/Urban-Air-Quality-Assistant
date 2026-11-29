"use client";

import React from "react";
import { Calendar, ExternalLink } from "lucide-react";
import { NewsArticle, NewsCategory } from "@/types/airQuality";

interface NewsFeedListProps {
  headingId: string;
  headingIcon: React.ReactNode;
  title: string;
  articles: NewsArticle[];
  isLoading: boolean;
  hasError: boolean;
  emptyMessage: string;
  skeletonCount?: number;
  loadingLabel: string;
  selectedCategory: NewsCategory | "all";
  onResetCategory: () => void;
}

function formatPublishedDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    const diffMs = Date.now() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    if (diffHours >= 0 && diffHours < 24) {
      return diffHours === 0 ? "Just now" : `${diffHours}h ago`;
    }
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "Recent";
  }
}

function getCategoryStyle(category: NewsCategory): string {
  switch (category) {
    case "AQI":
      return "bg-amber-950/70 text-amber-200 border-amber-500/45";
    case "Health":
      return "bg-rose-950/70 text-rose-200 border-rose-500/45";
    case "Policy":
      return "bg-emerald-950/70 text-emerald-200 border-emerald-500/45";
    case "Pollution":
    default:
      return "bg-[#2F4A3F] text-[#DCE7DF] border-[#94AE9F]/50";
  }
}

const EditorialNewsCard: React.FC<{ article: NewsArticle }> = ({ article }) => (
  <article className="group bg-[#1C2E27]/65 backdrop-blur-md rounded-2xl border border-[#2F4A3F]/80 p-5 shadow-xl flex flex-col justify-between gap-4 hover:border-[#94AE9F]/80 transition-all">
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span
          className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${getCategoryStyle(
            article.category
          )}`}
        >
          {article.category}
        </span>

        <span className="text-[11px] text-[#94AE9F] flex items-center gap-1">
          <Calendar className="h-3 w-3" aria-hidden="true" />
          <time dateTime={article.publishedAt}>{formatPublishedDate(article.publishedAt)}</time>
        </span>
      </div>

      <h4 className="text-sm font-bold text-[#DCE7DF] leading-snug line-clamp-2 group-hover:text-white transition-colors">
        {article.title}
      </h4>

      <p className="text-xs text-[#94AE9F] leading-relaxed line-clamp-3">
        {article.description}
      </p>
    </div>

    <div className="pt-3.5 border-t border-[#2F4A3F]/60 flex items-center justify-between gap-2">
      <span className="text-[11px] font-semibold text-[#94AE9F] truncate max-w-[58%]">
        {article.source}
      </span>

      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Read article: ${article.title} (opens in new tab)`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DCE7DF] hover:text-white px-2.5 py-1 rounded-lg bg-[#2F4A3F] border border-[#94AE9F]/50 hover:border-[#94AE9F] transition-all shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94AE9F]"
      >
        <span>Read Article</span>
        <ExternalLink className="h-3 w-3 text-[#DCE7DF]" aria-hidden="true" />
      </a>
    </div>
  </article>
);

/**
 * Renders a titled group of image-free air quality news cards with loading skeletons
 * and accessible empty states.
 */
export const NewsFeedList: React.FC<NewsFeedListProps> = ({
  headingId,
  headingIcon,
  title,
  articles,
  isLoading,
  hasError,
  emptyMessage,
  skeletonCount = 3,
  loadingLabel,
  selectedCategory,
  onResetCategory,
}) => (
  <section aria-labelledby={headingId} className="space-y-4">
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="text-[#94AE9F]">
          {headingIcon}
        </span>
        <h3 id={headingId} className="text-base font-bold text-[#DCE7DF]">
          {title}
        </h3>
      </div>
      {!isLoading && (
        <span className="text-[11px] font-medium text-[#94AE9F]">
          {articles.length} {articles.length === 1 ? "story" : "stories"}
        </span>
      )}
    </div>

    {isLoading ? (
      <div aria-label={loadingLabel} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-[#1C2E27]/40 border border-[#2F4A3F]/60 p-5 space-y-3 animate-pulse"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-16 rounded-full bg-[#2F4A3F]/60" />
              <div className="h-3 w-20 rounded bg-[#2F4A3F]/50" />
            </div>
            <div className="h-4 w-full rounded bg-[#2F4A3F]/70" />
            <div className="h-4 w-4/5 rounded bg-[#2F4A3F]/70" />
            <div className="h-3 w-full rounded bg-[#2F4A3F]/50" />
            <div className="h-3 w-2/3 rounded bg-[#2F4A3F]/50" />
            <div className="pt-3 border-t border-[#2F4A3F]/50 flex justify-between items-center">
              <div className="h-3 w-24 rounded bg-[#2F4A3F]/50" />
              <div className="h-6 w-24 rounded-lg bg-[#2F4A3F]/60" />
            </div>
          </div>
        ))}
      </div>
    ) : !hasError && articles.length === 0 ? (
      <div className="text-center py-10 rounded-2xl border border-dashed border-[#2F4A3F] bg-[#1C2E27]/30 p-6 space-y-2.5">
        <p className="text-sm font-medium text-[#DCE7DF]">{emptyMessage}</p>
        {selectedCategory !== "all" && (
          <button
            type="button"
            onClick={onResetCategory}
            className="text-xs px-3 py-1 rounded-full bg-[#2F4A3F] border border-[#94AE9F]/50 text-[#DCE7DF] hover:border-[#94AE9F] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94AE9F]"
          >
            Show All Coverage
          </button>
        )}
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {articles.map((article) => (
          <EditorialNewsCard key={article.id} article={article} />
        ))}
      </div>
    )}
  </section>
);
