"use client";

import React from "react";

export interface ProfileOptionItem<T extends string> {
  id: T;
  label: string;
  icon: React.ReactNode;
}

interface ProfileOptionGroupProps<T extends string> {
  label: string;
  labelIcon: React.ReactNode;
  groupAriaLabel: string;
  options: readonly ProfileOptionItem<T>[];
  isOptionActive: (id: T) => boolean;
  onSelect: (id: T) => void;
}

/**
 * Accessible, button-driven pill group used within HouseholdProfileDrawer.
 * Renders WCAG AA compliant active/inactive pills with `role="group"` and `aria-pressed`.
 */
export function ProfileOptionGroup<T extends string>({
  label,
  labelIcon,
  groupAriaLabel,
  options,
  isOptionActive,
  onSelect,
}: ProfileOptionGroupProps<T>) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-2 text-xs font-semibold text-[#DCE7DF]">
        <span aria-hidden="true" className="text-[#94AE9F] shrink-0">
          {labelIcon}
        </span>
        <span>{label}</span>
      </div>

      <div role="group" aria-label={groupAriaLabel} className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = isOptionActive(option.id);
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelect(option.id)}
              aria-pressed={active}
              aria-label={`${label}: ${option.label}`}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94AE9F] ${
                active
                  ? "border-[#94AE9F] bg-[#2F4A3F] text-[#DCE7DF] shadow-[0_0_12px_rgba(148,174,159,0.22)]"
                  : "border-[#2F4A3F] bg-[#0F1A16]/75 text-[#94AE9F] hover:border-[#94AE9F]/70 hover:text-[#DCE7DF]"
              }`}
            >
              <span aria-hidden="true">{option.icon}</span>
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
