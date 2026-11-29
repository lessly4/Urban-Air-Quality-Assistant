"use client";

import React, { useState, useRef } from "react";
import { useAirQuality } from "@/hooks/useAirQuality";
import { DASHBOARD_VIEWS } from "@/config/constants";
import { DashboardViewId } from "@/types/airQuality";
import { AirQualityHeader } from "@/components/AirQualityHeader";
import { AQIOverviewCard } from "@/components/AQIOverviewCard";
import { InversionAlertBanner } from "@/components/InversionAlertBanner";
import { HourlyTimeline } from "@/components/HourlyTimeline";
import { HouseholdProfileDrawer } from "@/components/HouseholdProfileDrawer";
import { ActionCardsSection } from "@/components/ActionCardsSection";
import { CommunityImpactSummary } from "@/components/CommunityImpactSummary";
import { AirQualityNewsSection } from "@/components/AirQualityNewsSection";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import {
  AlertCircle,
  RefreshCw,
  Sparkles,
  Shield,
  Activity,
  Calculator,
  Newspaper,
} from "lucide-react";

const VIEW_ICONS: Record<DashboardViewId, React.ReactNode> = {
  live_forecast: <Activity className="h-4 w-4" aria-hidden="true" />,
  action_plan: <Sparkles className="h-4 w-4" aria-hidden="true" />,
  community_math: <Calculator className="h-4 w-4" aria-hidden="true" />,
  global_news: <Newspaper className="h-4 w-4" aria-hidden="true" />,
};

export default function Home() {
  const {
    location,
    profile,
    currentAQ,
    hourly,
    recommendationsData,
    isLoadingAQ,
    isLoadingRecs,
    errorMessage,
    refresh,
    updateLocation,
    updateProfile,
  } = useAirQuality();

  const [activeView, setActiveView] = useState<DashboardViewId>("live_forecast");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % DASHBOARD_VIEWS.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + DASHBOARD_VIEWS.length) % DASHBOARD_VIEWS.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = DASHBOARD_VIEWS.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const targetView = DASHBOARD_VIEWS[nextIndex];
      setActiveView(targetView.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-[#0F1A16] bg-[radial-gradient(ellipse_at_top_left,rgba(47,74,63,0.32),transparent_55%)] text-[#DCE7DF] font-sans transition-colors flex flex-col">
      {/* Screen reader live region for background updates */}
      <div className="sr-only" role="status" aria-live="polite">
        {isLoadingAQ
          ? `Loading real-time air quality data for ${location.name}...`
          : currentAQ
          ? `Air quality updated for ${location.name}: AQI ${currentAQ.aqi}, ${currentAQ.aqiCategory}. ${
              currentAQ.inversionDetected ? "Thermal inversion detected." : ""
            }`
          : ""}
      </div>

      {/* Top Navigation & City Search (Pinned) */}
      <AirQualityHeader
        currentLocationName={location.name}
        onSelectLocation={updateLocation}
        onRefresh={refresh}
        isRefreshing={isLoadingAQ}
        lastUpdated={currentAQ?.updatedAt}
        inversionDetected={currentAQ?.inversionDetected}
      />

      {/* Main Container */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 focus:outline-none"
      >
        {/* Error Notification */}
        {errorMessage && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/45 text-rose-100 flex items-center justify-between gap-3 text-xs backdrop-blur-md"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={refresh}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-medium hover:bg-rose-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#94AE9F]"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading state for initial fetch */}
        {isLoadingAQ && !currentAQ ? (
          <div className="flex flex-col items-center justify-center py-28 space-y-4" role="status">
            <RefreshCw className="h-8 w-8 text-[#94AE9F] animate-spin" aria-hidden="true" />
            <p className="text-sm font-medium text-[#94AE9F]">
              Retrieving live atmospheric boundary layer &amp; AQI data from Open-Meteo...
            </p>
          </div>
        ) : (
          <>
            {/* Pinned Thermal Inversion Alert (when active) */}
            {currentAQ && (
              <ErrorBoundary fallbackTitle="Inversion alert banner unavailable">
                <InversionAlertBanner currentAQ={currentAQ} />
              </ErrorBoundary>
            )}

            {/* Prominent Flat Segmentation Bar (Multi-View Switcher) */}
            <nav aria-label="Dashboard view switcher">
              <div
                role="tablist"
                aria-label="Dashboard views"
                className="flex flex-wrap items-center border-b border-[#2F4A3F]/80 bg-[#1C2E27]/45 backdrop-blur-md rounded-t-2xl px-2 sm:px-4"
              >
                {DASHBOARD_VIEWS.map((view, idx) => {
                  const isActive = activeView === view.id;
                  return (
                    <button
                      key={view.id}
                      id={`tab-${view.id}`}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={`tabpanel-${view.id}`}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => setActiveView(view.id)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className={`relative flex items-center gap-2 px-4 py-3.5 text-xs sm:text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#94AE9F] rounded-t-lg ${
                        isActive
                          ? "text-[#DCE7DF]"
                          : "text-[#94AE9F] hover:text-[#DCE7DF]"
                      }`}
                    >
                      {VIEW_ICONS[view.id]}
                      <span>{view.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#94AE9F] rounded-full shadow-[0_0_12px_rgba(148,174,159,0.85)]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* VIEW 1: Live Air & Forecast */}
            {activeView === "live_forecast" && (
              <ErrorBoundary fallbackTitle="Live forecast view unavailable">
                <section
                  id="tabpanel-live_forecast"
                  role="tabpanel"
                  aria-labelledby="tab-live_forecast"
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn"
                >
                  <div className="lg:col-span-5">
                    {currentAQ && (
                      <AQIOverviewCard
                        currentAQ={currentAQ}
                        locationName={`${location.name}, ${location.country}`}
                      />
                    )}
                  </div>
                  <div className="lg:col-span-7">
                    <HourlyTimeline
                      hourly={hourly}
                      safeWindowDescription={recommendationsData?.safeOutdoorWindowDescription}
                    />
                  </div>
                </section>
              </ErrorBoundary>
            )}

            {/* VIEW 2: Personalized Action Plan */}
            {activeView === "action_plan" && (
              <ErrorBoundary fallbackTitle="Action plan view unavailable">
                <section
                  id="tabpanel-action_plan"
                  role="tabpanel"
                  aria-labelledby="tab-action_plan"
                  className="space-y-6 animate-fadeIn"
                >
                  <HouseholdProfileDrawer
                    profile={profile}
                    onChange={updateProfile}
                  />

                  <div aria-labelledby="action-engine-title" className="space-y-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-[#94AE9F]" aria-hidden="true" />
                        <h2 id="action-engine-title" className="text-xl font-bold text-[#DCE7DF] tracking-tight">
                          Tailored Action Engine
                        </h2>
                      </div>
                      <p className="text-xs text-[#94AE9F] mt-0.5">
                        Prioritized guidance across daily routines, indoor air quality, and clean community alternatives
                      </p>
                    </div>

                    {recommendationsData?.summary && (
                      <div className="p-4 rounded-2xl bg-[#1C2E27]/60 backdrop-blur-md border border-[#2F4A3F]/80 text-xs text-[#94AE9F] leading-relaxed">
                        <span className="font-bold text-[#DCE7DF] block mb-1">
                          Scenario Synthesis:
                        </span>
                        {recommendationsData.summary}
                      </div>
                    )}

                    <ActionCardsSection
                      recommendations={recommendationsData?.recommendations || []}
                      isLoading={isLoadingRecs}
                      source={recommendationsData?.source}
                    />
                  </div>
                </section>
              </ErrorBoundary>
            )}

            {/* VIEW 3: Community & Impact Math */}
            {activeView === "community_math" && (
              <ErrorBoundary fallbackTitle="Community impact math view unavailable">
                <section
                  id="tabpanel-community_math"
                  role="tabpanel"
                  aria-labelledby="tab-community_math"
                  className="animate-fadeIn"
                >
                  {recommendationsData?.aggregatedImpact ? (
                    <CommunityImpactSummary
                      aggregated={recommendationsData.aggregatedImpact}
                      locationName={location.name}
                      recommendations={recommendationsData.recommendations}
                    />
                  ) : (
                    <div className="p-12 text-center rounded-2xl bg-[#1C2E27]/40 border border-[#2F4A3F]/60 text-xs text-[#94AE9F]">
                      Calculating community impact metrics...
                    </div>
                  )}
                </section>
              </ErrorBoundary>
            )}

            {/* VIEW 4: Global & Local Air News */}
            {activeView === "global_news" && (
              <ErrorBoundary fallbackTitle="Global air news view unavailable">
                <section
                  id="tabpanel-global_news"
                  role="tabpanel"
                  aria-labelledby="tab-global_news"
                  className="animate-fadeIn"
                >
                  <AirQualityNewsSection
                    locationName={location.name}
                    countryName={location.country}
                  />
                </section>
              </ErrorBoundary>
            )}
          </>
        )}
      </main>

      {/* Footer with Scientific Attribution & Medical Disclaimer */}
      <footer className="mt-12 border-t border-[#2F4A3F]/60 bg-[#0F1A16]/85 backdrop-blur-md py-7">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-xs text-[#94AE9F] space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-[#94AE9F]" aria-hidden="true" />
              <span className="font-semibold text-[#DCE7DF]">
                Urban Air Quality Assistant
              </span>
              <span>• Deep Forest Edition</span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#94AE9F]">
              <span>Weather &amp; AQ Data: <strong className="text-[#DCE7DF]">Open-Meteo Public API</strong></span>
              <span>Guideline Reference: <strong className="text-[#DCE7DF]">WHO 2021 Global Air Quality</strong></span>
            </div>
          </div>
          <p className="text-[11px] text-[#94AE9F] leading-relaxed">
            <strong className="text-[#DCE7DF]">Disclaimer:</strong> This application provides decision support heuristics based on EPA and IPCC exposure factors. It does not replace individualized clinical advice. High-risk patients with severe COPD or asthma should consult their primary physician during hazardous smog events.
          </p>
        </div>
      </footer>
    </div>
  );
}
