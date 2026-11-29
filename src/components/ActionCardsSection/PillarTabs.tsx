// src/components/ActionCardsSection/PillarTabs.tsx
"use client";

import React from "react";
import { PillarType } from "@/types/airQuality";

export interface PillarTab {
  id: PillarType | "all";
  label: string;
  icon: React.ReactNode;
}

interface PillarTabsProps {
  pillars: PillarTab[];
  selected: PillarType | "all";
  onSelect: (id: PillarType | "all") => void;
}

export const PillarTabs: React.FC<PillarTabsProps> = ({
  pillars,
  selected,
  onSelect,
}) => {
  return (
    <div
      role="tablist"
      aria-label="Filter recommendations by pillar"
      className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#1C2E27]/70 border border-[#2F4A3F]/80 w-fit backdrop-blur-md"
    >
      {pillars.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={selected === tab.id}
          aria-controls="pillar-cards-grid"
          type="button"
          onClick={() => onSelect(tab.id)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94AE9F] ${
            selected === tab.id
              ? "bg-[#2F4A3F] text-[#DCE7DF] border border-[#94AE9F]/60 shadow-[0_0_12px_rgba(148,174,159,0.18)]"
              : "text-[#94AE9F] hover:text-[#DCE7DF] border border-transparent"
          }`}
        >
          {tab.icon}
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
};
