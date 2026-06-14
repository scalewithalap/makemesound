export const TIER_LIMITS = {
  free: {
    dailyTranslations: 3,
    maxCharsPerMessage: 500,
    requestsPerMinute: 3,
    abuseThresholdPer5Min: 50,
    label: "Free",
  },
  silver: {
    dailyTranslations: 30,
    maxCharsPerMessage: 2000,
    requestsPerMinute: 10,
    abuseThresholdPer5Min: 50,
    label: "Silver",
  },
  gold: {
    dailyTranslations: Infinity,
    maxCharsPerMessage: 10000,
    requestsPerMinute: 30,
    abuseThresholdPer5Min: 50,
    label: "Gold",
  },
} as const;

export type TierName = keyof typeof TIER_LIMITS;
