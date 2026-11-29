"use client";

import React from "react";
import {
  Users,
  Flame,
  Shield,
  Car,
  Utensils,
  SlidersHorizontal,
  HeartPulse,
  Baby,
  Wind,
  Train,
  Footprints,
  Laptop,
  Zap,
  Sparkles,
} from "lucide-react";
import {
  HouseholdProfile,
  VulnerabilityType,
  CommuteMode,
  HeatingFuel,
  CookingFuel,
  HomePurifierSetup,
} from "@/types/airQuality";
import { ProfileOptionGroup, ProfileOptionItem } from "./ProfileOptionGroup";

interface HouseholdProfileDrawerProps {
  profile: HouseholdProfile;
  onChange: (updated: HouseholdProfile) => void;
}

type SensitivityOptionId = VulnerabilityType | "standard";

const SENSITIVITY_OPTIONS: readonly ProfileOptionItem<SensitivityOptionId>[] = [
  { id: "standard", label: "Standard", icon: <Sparkles className="h-3.5 w-3.5" /> },
  { id: "children", label: "Children (<5 yrs)", icon: <Baby className="h-3.5 w-3.5" /> },
  { id: "elderly", label: "Elderly (65+)", icon: <Users className="h-3.5 w-3.5" /> },
  { id: "asthma_respiratory", label: "Asthma / Respiratory", icon: <Wind className="h-3.5 w-3.5" /> },
  { id: "cardiovascular", label: "Cardiovascular", icon: <HeartPulse className="h-3.5 w-3.5" /> },
  { id: "pregnant", label: "Pregnancy", icon: <Shield className="h-3.5 w-3.5" /> },
];

const COMMUTE_OPTIONS: readonly ProfileOptionItem<CommuteMode>[] = [
  { id: "car_windows_shut", label: "Car (AC)", icon: <Car className="h-3.5 w-3.5" /> },
  { id: "two_wheeler_open", label: "Motorbike / Scooter", icon: <Wind className="h-3.5 w-3.5" /> },
  { id: "public_transit", label: "Public Transit", icon: <Train className="h-3.5 w-3.5" /> },
  { id: "walk_cycle", label: "Walk / Cycle", icon: <Footprints className="h-3.5 w-3.5" /> },
  { id: "work_from_home", label: "Work From Home", icon: <Laptop className="h-3.5 w-3.5" /> },
];

const PURIFIER_OPTIONS: readonly ProfileOptionItem<HomePurifierSetup>[] = [
  { id: "none", label: "None", icon: <Shield className="h-3.5 w-3.5" /> },
  { id: "diy_corsirosenthal", label: "DIY Corsi-Rosenthal", icon: <Shield className="h-3.5 w-3.5" /> },
  { id: "single_hepa", label: "Active HEPA (Room)", icon: <Shield className="h-3.5 w-3.5" /> },
  { id: "whole_home_hepa", label: "Whole-Home HEPA", icon: <Shield className="h-3.5 w-3.5" /> },
];

const HEATING_OPTIONS: readonly ProfileOptionItem<HeatingFuel>[] = [
  { id: "electric_heatpump", label: "Electric / Heat Pump", icon: <Zap className="h-3.5 w-3.5" /> },
  { id: "lpg_piped_gas", label: "Natural Gas / LPG", icon: <Flame className="h-3.5 w-3.5" /> },
  { id: "biomass_wood_coal", label: "Wood / Solid Fuel", icon: <Flame className="h-3.5 w-3.5" /> },
  { id: "kerosene", label: "Kerosene", icon: <Flame className="h-3.5 w-3.5" /> },
  { id: "district_central", label: "District Heat", icon: <Zap className="h-3.5 w-3.5" /> },
];

const COOKING_OPTIONS: readonly ProfileOptionItem<CookingFuel>[] = [
  { id: "electric_induction", label: "Electric / Induction", icon: <Zap className="h-3.5 w-3.5" /> },
  { id: "lpg_piped_gas", label: "Natural Gas / LPG", icon: <Flame className="h-3.5 w-3.5" /> },
  { id: "biomass_wood_coal", label: "Wood / Solid Fuel", icon: <Flame className="h-3.5 w-3.5" /> },
  { id: "kerosene", label: "Kerosene Stove", icon: <Flame className="h-3.5 w-3.5" /> },
];

/**
 * Compact, single-container household personalization control panel composed of
 * accessible segmented pill groups and quick-apply scenario presets.
 */
export const HouseholdProfileDrawer: React.FC<HouseholdProfileDrawerProps> = ({
  profile,
  onChange,
}) => {
  const handleSensitivitySelect = (id: SensitivityOptionId) => {
    if (id === "standard") {
      onChange({ ...profile, vulnerabilities: [] });
      return;
    }
    const exists = profile.vulnerabilities.includes(id);
    const updated = exists
      ? profile.vulnerabilities.filter((v) => v !== id)
      : [...profile.vulnerabilities, id];
    onChange({ ...profile, vulnerabilities: updated });
  };

  const applyPreset = (presetKey: "vulnerable_family" | "clean_apartment" | "commuter_kerosene") => {
    if (presetKey === "vulnerable_family") {
      onChange({
        vulnerabilities: ["children", "asthma_respiratory"],
        commuteMode: "two_wheeler_open",
        heatingFuel: "biomass_wood_coal",
        cookingFuel: "lpg_piped_gas",
        homePurifierSetup: "none",
        ventilationHabit: "morning_airing",
        commuteDistanceKm: 12,
        roomSizeM2: 30,
      });
    } else if (presetKey === "clean_apartment") {
      onChange({
        vulnerabilities: ["elderly"],
        commuteMode: "public_transit",
        heatingFuel: "electric_heatpump",
        cookingFuel: "electric_induction",
        homePurifierSetup: "single_hepa",
        ventilationHabit: "sealed_ac_purifier",
        commuteDistanceKm: 15,
        roomSizeM2: 45,
      });
    } else {
      onChange({
        vulnerabilities: ["cardiovascular"],
        commuteMode: "car_windows_shut",
        heatingFuel: "kerosene",
        cookingFuel: "biomass_wood_coal",
        homePurifierSetup: "none",
        ventilationHabit: "windows_open_always",
        commuteDistanceKm: 20,
        roomSizeM2: 25,
      });
    }
  };

  return (
    <section
      aria-label="Personalization and Household Profile"
      className="bg-[#1C2E27]/60 backdrop-blur-md rounded-2xl border border-[#2F4A3F]/80 shadow-xl overflow-hidden"
    >
      {/* Compact Header Bar */}
      <div className="px-5 py-4 border-b border-[#2F4A3F]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-[#2F4A3F] border border-[#94AE9F]/40 flex items-center justify-center text-[#DCE7DF] shrink-0">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#DCE7DF] tracking-tight">
              Personalization &amp; Household Profile
            </h3>
            <p className="text-[11px] text-[#94AE9F]">
              Unified control panel driving deterministic dose math &amp; tailored guidance
            </p>
          </div>
        </div>

        {/* Quick Presets */}
        <div role="group" aria-label="Household profile quick presets" className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-[#94AE9F] mr-1">Presets:</span>
          <button
            type="button"
            onClick={() => applyPreset("vulnerable_family")}
            className="text-[11px] px-2.5 py-1 rounded-full bg-[#0F1A16]/80 border border-[#2F4A3F] text-[#DCE7DF] hover:border-[#94AE9F] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94AE9F]"
          >
            Family + Asthma
          </button>
          <button
            type="button"
            onClick={() => applyPreset("commuter_kerosene")}
            className="text-[11px] px-2.5 py-1 rounded-full bg-[#0F1A16]/80 border border-[#2F4A3F] text-[#DCE7DF] hover:border-[#94AE9F] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94AE9F]"
          >
            Commuter + Solid Fuel
          </button>
          <button
            type="button"
            onClick={() => applyPreset("clean_apartment")}
            className="text-[11px] px-2.5 py-1 rounded-full bg-[#0F1A16]/80 border border-[#2F4A3F] text-[#DCE7DF] hover:border-[#94AE9F] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94AE9F]"
          >
            Electrified + HEPA
          </button>
        </div>
      </div>

      {/* Unified Report-Style Rows */}
      <div className="divide-y divide-[#2F4A3F]/60">
        <div className="px-5 py-4">
          <ProfileOptionGroup
            label="Household Sensitivity"
            labelIcon={<Users className="h-4 w-4" />}
            groupAriaLabel="Select household sensitivity factors"
            options={SENSITIVITY_OPTIONS}
            isOptionActive={(id) =>
              id === "standard"
                ? profile.vulnerabilities.length === 0
                : profile.vulnerabilities.includes(id)
            }
            onSelect={handleSensitivitySelect}
          />
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 divide-y xl:divide-y-0 xl:divide-x divide-[#2F4A3F]/60">
          <div className="px-5 py-4">
            <ProfileOptionGroup
              label="Primary Commute Mode"
              labelIcon={<Car className="h-4 w-4" />}
              groupAriaLabel="Select primary commute mode"
              options={COMMUTE_OPTIONS}
              isOptionActive={(id) => profile.commuteMode === id}
              onSelect={(id) => onChange({ ...profile, commuteMode: id })}
            />
          </div>

          <div className="px-5 py-4">
            <ProfileOptionGroup
              label="HEPA Air Purifier Setup"
              labelIcon={<Shield className="h-4 w-4" />}
              groupAriaLabel="Select indoor HEPA air purifier setup"
              options={PURIFIER_OPTIONS}
              isOptionActive={(id) => profile.homePurifierSetup === id}
              onSelect={(id) => onChange({ ...profile, homePurifierSetup: id })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 divide-y xl:divide-y-0 xl:divide-x divide-[#2F4A3F]/60">
          <div className="px-5 py-4">
            <ProfileOptionGroup
              label="Space Heating Fuel"
              labelIcon={<Flame className="h-4 w-4" />}
              groupAriaLabel="Select space heating fuel"
              options={HEATING_OPTIONS}
              isOptionActive={(id) => profile.heatingFuel === id}
              onSelect={(id) => onChange({ ...profile, heatingFuel: id })}
            />
          </div>

          <div className="px-5 py-4">
            <ProfileOptionGroup
              label="Cooking Stovetop Fuel"
              labelIcon={<Utensils className="h-4 w-4" />}
              groupAriaLabel="Select cooking stovetop fuel"
              options={COOKING_OPTIONS}
              isOptionActive={(id) => profile.cookingFuel === id}
              onSelect={(id) => onChange({ ...profile, cookingFuel: id })}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
