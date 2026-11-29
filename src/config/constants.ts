import { DashboardViewId, GeoLocation, HouseholdProfile } from "@/types/airQuality";

/**
 * Default fallback city loaded on initial dashboard mount.
 */
export const DEFAULT_LOCATION: GeoLocation = {
  name: "Delhi",
  country: "India",
  latitude: 28.65195,
  longitude: 77.23149,
  admin1: "Delhi",
  timezone: "Asia/Kolkata",
  countryCode: "IN",
};

/**
 * Baseline household profile reflecting elevated winter smog risk.
 */
export const DEFAULT_PROFILE: HouseholdProfile = {
  vulnerabilities: ["children", "asthma_respiratory"],
  commuteMode: "two_wheeler_open",
  heatingFuel: "biomass_wood_coal",
  cookingFuel: "lpg_piped_gas",
  homePurifierSetup: "none",
  ventilationHabit: "morning_airing",
  commuteDistanceKm: 12,
  roomSizeM2: 30,
};

/**
 * Curated global winter-smog hotspots for one-click comparison.
 */
export const PRESET_CITIES: GeoLocation[] = [
  {
    name: "Delhi",
    country: "India",
    latitude: 28.65195,
    longitude: 77.23149,
    timezone: "Asia/Kolkata",
    countryCode: "IN",
  },
  {
    name: "Lahore",
    country: "Pakistan",
    latitude: 31.558,
    longitude: 74.3507,
    timezone: "Asia/Karachi",
    countryCode: "PK",
  },
  {
    name: "Beijing",
    country: "China",
    latitude: 39.9075,
    longitude: 116.3972,
    timezone: "Asia/Shanghai",
    countryCode: "CN",
  },
  {
    name: "Salt Lake City",
    country: "United States",
    latitude: 40.7608,
    longitude: -111.891,
    timezone: "America/Denver",
    countryCode: "US",
  },
  {
    name: "London",
    country: "United Kingdom",
    latitude: 51.5085,
    longitude: -0.1257,
    timezone: "Europe/London",
    countryCode: "GB",
  },
];

/**
 * Cache TTL and Next.js ISR revalidation intervals across client and API layers.
 */
export const CACHE_CONFIG = {
  clientMemoryTtlMs: 2 * 60 * 1000, // 2 minutes client-side memory cache
  serverGeocodeRevalidateSec: 3600, // 1 hour server cache
  serverAirQualityRevalidateSec: 300, // 5 minutes server cache
  serverNewsRevalidateSec: 900, // 15 minutes server news cache
  serverNewsStaleWhileRevalidateSec: 1800,
} as const;

/**
 * News API defaults, topic filters, and relevance scoring constants.
 */
export const NEWS_CONFIG = {
  defaultGlobalQuery: '("air quality" OR "air pollution" OR PM2.5 OR smog OR AQI)',
  defaultGlobalRssQuery: "air quality OR PM2.5 OR urban smog OR air pollution",
  maxArticlesPerFeed: 9,
  maxRssItemsToScan: 12,
  relevanceKeywords: [
    "aqi",
    "pm2.5",
    "pm10",
    "air quality",
    "air pollution",
    "smog",
    "particulate",
    "clean air",
    "respiratory",
    "inversion",
    "emissions",
  ] as readonly string[],
} as const;

/**
 * Top-level segmented dashboard navigation view definitions.
 */
export const DASHBOARD_VIEWS: readonly { id: DashboardViewId; label: string }[] = [
  { id: "live_forecast", label: "Live Air & Forecast" },
  { id: "action_plan", label: "Personalized Action Plan" },
  { id: "community_math", label: "Community & Impact Math" },
  { id: "global_news", label: "Global Air News" },
] as const;
