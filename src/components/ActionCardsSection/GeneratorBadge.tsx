// src/components/ActionCardsSection/GeneratorBadge.tsx
"use client";

import React from "react";
import { Sparkles, Shield } from "lucide-react";

export interface GeneratorBadgeProps {
  source?: "genai" | "deterministic_rules";
}

export const GeneratorBadge: React.FC<GeneratorBadgeProps> = ({ source }) => {
  return source === "genai" ? (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-[#1C2E27] text-[#DCE7DF] border border-[#94AE9F]/50">
      <Sparkles className="h-3.5 w-3.5 text-[#94AE9F]" aria-hidden="true" />
      GenAI Structured Engine
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-[#1C2E27] text-[#94AE9F] border border-[#2F4A3F]">
      <Shield className="h-3.5 w-3.5 text-[#94AE9F]" aria-hidden="true" />
      Deterministic Rule Engine (Zero-Latency)
    </span>
  );
};
