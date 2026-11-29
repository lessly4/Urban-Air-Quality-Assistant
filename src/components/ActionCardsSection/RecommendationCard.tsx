// src/components/ActionCardsSection/RecommendationCard.tsx
"use client";

import React from "react";
import { CheckCircle2, ChevronDown, ChevronUp, Clock } from "lucide-react";
import { RecommendationItem, ImpactMetrics, PillarType } from "@/types/airQuality";
import { ImpactMathModal } from "./ImpactMathModal";

export interface RecommendationCardProps {
  item: RecommendationItem;
  expanded: boolean;
  onToggleExpand: () => void;
  onOpenImpact: () => void;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({
  item,
  expanded,
  onToggleExpand,
  onOpenImpact,
}) => {
  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-rose-950/70 text-rose-300 border-rose-500/40";
      case "high":
        return "bg-amber-950/70 text-amber-300 border-amber-500/40";
      default:
        return "bg-[#2F4A3F]/70 text-[#DCE7DF] border-[#94AE9F]/40";
    }
  };

  const getPillarLabel = (pillar: PillarType) => {
    switch (pillar) {
      case "daily_routines":
        return "Daily Routines";
      case "indoor_air_quality":
        return "Indoor Air Quality";
      case "community_alternatives":
        return "Community Action";
    }
  };

  return (
    <div
      className="bg-[#1C2E27]/60 backdrop-blur-md rounded-2xl border border-[#2F4A3F]/80 p-5 shadow-xl flex flex-col justify-between hover:border-[#94AE9F]/70 transition-all group"
    >
      <div>
        {/* Header tags */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1.5">
            <span
              className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${getPriorityStyle(
                item.priority
              )}`}
            >
              {item.priority} priority
            </span>
            <span className="text-[10px] font-semibold text-[#94AE9F] px-2.5 py-0.5 rounded-full bg-[#0F1A16]/60 border border-[#2F4A3F]/70">
              {getPillarLabel(item.pillar)}
            </span>
          </div>
          {item.timingWindow && (
            <span className="text-[11px] text-[#94AE9F] font-medium flex items-center gap-1">
              <Clock className="h-3 w-3 text-[#94AE9F]" aria-hidden="true" />
              {item.timingWindow}
            </span>
          )}
        </div>

        {/* Title & Summary */}
        <h4 className="text-base font-bold text-[#DCE7DF] tracking-tight group-hover:text-white transition-colors">
          {item.title}
        </h4>
        <p className="text-xs text-[#94AE9F] mt-1.5 leading-relaxed">{item.summary}</p>

        {/* Action Steps Checklist */}
        <div className="mt-4 space-y-2">
          {item.actionSteps.map((step, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs text-[#DCE7DF]/90">
              <CheckCircle2 className="h-4 w-4 text-[#94AE9F] shrink-0 mt-0.5" aria-hidden="true" />
              <span className="leading-snug">{step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Section: Direct Impact Metrics & Explainer Button */}
      <div className="mt-5 pt-4 border-t border-[#2F4A3F]/60 space-y-3">
        {/* Metric Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <div className="p-2.5 rounded-xl bg-[#0F1A16]/70 border border-[#2F4A3F]/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94AE9F] block">Inhalation Cut</span>
            <span className="text-sm font-extrabold text-[#DCE7DF]">-{item.impact.exposureReductionPercent}%</span>
          </div>
          <div className="p-2.5 rounded-xl bg-[#0F1A16]/70 border border-[#2F4A3F]/80">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94AE9F] block">PM2.5 Saved</span>
            <span className="text-sm font-extrabold text-emerald-300">{item.impact.doseSavedUgPerDay} µg/day</span>
          </div>
          {item.impact.co2SavedKgPerWeek > 0 ? (
            <div className="p-2.5 rounded-xl bg-[#0F1A16]/70 border border-[#2F4A3F]/80 col-span-2 sm:col-span-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#94AE9F] block">CO2 Avoided</span>
              <span className="text-sm font-extrabold text-[#DCE7DF]">{item.impact.co2SavedKgPerWeek} kg/wk</span>
            </div>
          ) : item.impact.pm25EmissionsAvoidedKgPerWeek > 0 ? (
            <div className="p-2.5 rounded-xl bg-[#0F1A16]/70 border border-[#2F4A3F]/80 col-span-2 sm:col-span-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#94AE9F] block">Direct PM Avoided</span>
              <span className="text-sm font-extrabold text-amber-300">
                {Math.round(item.impact.pm25EmissionsAvoidedKgPerWeek * 1000)} g/wk
              </span>
            </div>
          ) : (
            <div className="p-2.5 rounded-xl bg-[#0F1A16]/70 border border-[#2F4A3F]/80 col-span-2 sm:col-span-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#94AE9F] block">Target Clean Air</span>
              <span className="text-sm font-semibold text-[#DCE7DF]">Sanctuary Zone</span>
            </div>
          )}
        </div>

        {/* Evidence why toggle & Math link */}
        <div className="flex items-center justify-between text-xs pt-1">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={expanded}
            aria-controls={`why-science-${item.id}`}
            className="text-[#94AE9F] hover:text-[#DCE7DF] flex items-center gap-1 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94AE9F] rounded-md px-1"
          >
            <span>{expanded ? "Hide Science" : "Why This Works"}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenImpact}
            aria-label={`Open direct impact calculation breakdown for ${item.title}`}
            className="text-[#DCE7DF] hover:text-white font-semibold flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#2F4A3F] border border-[#94AE9F]/50 hover:border-[#94AE9F] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94AE9F]"
          >
            <Calculator className="h-3.5 w-3.5 text-[#DCE7DF]" aria-hidden="true" />
            <span>Direct Impact Math</span>
          </button>
        </div>

        {/* Expandable Why Science */}
        {expanded && (
          <div
            id={`why-science-${item.id}`}
            role="region"
            aria-label="Epidemiological and atmospheric rationale"
            className="p-3.5 rounded-xl bg-[#0F1A16]/75 border border-[#2F4A3F] text-xs text-[#94AE9F] leading-relaxed animate-fadeIn"
          >
            <span className="font-bold text-[#DCE7DF] block mb-1">Epidemiological &amp; Atmospheric Rationale:</span>
            {item.evidenceWhy}
          </div>
        )}
      </div>
    </div>
  );
};
