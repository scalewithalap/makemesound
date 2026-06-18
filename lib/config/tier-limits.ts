export const TIER_LIMITS = {
  free: {
    dailyTranslations: 3,
    maxCharsPerMessage: 1000,
    requestsPerMinute: 3,
    abuseThresholdPer5Min: 10,
    maxDictionaryEntries: 10,
    label: "Free",
  },
  silver: {
    dailyTranslations: 30,
    maxCharsPerMessage: 5000,
    requestsPerMinute: 5,
    abuseThresholdPer5Min: 25,
    maxDictionaryEntries: 250,
    label: "Silver",
  },
  gold: {
    dailyTranslations: Infinity,
    maxCharsPerMessage: 10000,
    requestsPerMinute: 30,
    abuseThresholdPer5Min: 50,
    maxDictionaryEntries: Infinity,
    label: "Gold",
  },
} as const;

export type TierName = keyof typeof TIER_LIMITS;
