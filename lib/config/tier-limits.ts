export interface TierConfig {
  id: "free" | "silver" | "gold";
  name: string;
  label: string;
  price: string;
  period: string;
  monthlyPrice: string;
  yearlyPrice: string;
  annualBilledTotal?: string;
  lifetimePrice?: string;
  lifetimeOriginalPrice?: string;
  description: string;
  features: string[];
  cta: string;
  chooseCta: string;
  href: string;
  popular: boolean;
  borderClass?: string;

  // Rate Limiting & Functional Limits
  dailyTransformations: number;
  maxCharsPerMessage: number;
  requestsPerMinute: number;
  abuseThresholdPer5Min: number;
  maxDictionaryEntries: number;
}

export const TIER_LIMITS: Record<"free" | "silver" | "gold", TierConfig> = {
  free: {
    id: "free",
    name: "Free",
    label: "Free",
    price: "$0",
    period: "forever",
    monthlyPrice: "$0",
    yearlyPrice: "$0",
    description: "Test out standard voice tones and basic drafts.",
    features: [
      "3 transformations per day",
      "500 characters per message",
      "10 custom dictionary terms",
      "6 standard voice tones",
      "Saved history",
    ],
    cta: "Get Started — $0 Forever",
    chooseCta: "Current Plan",
    href: "/login",
    popular: false,
    borderClass: "border-border/60",
    dailyTransformations: 3,
    maxCharsPerMessage: 500,
    requestsPerMinute: 3,
    abuseThresholdPer5Min: 10,
    maxDictionaryEntries: 10,
  },
  silver: {
    id: "silver",
    name: "Silver",
    label: "Silver",
    price: "$19.95",
    period: "/month",
    monthlyPrice: "$19.95",
    yearlyPrice: "$13.95",
    annualBilledTotal: "$167.40",
    lifetimePrice: "$249",
    lifetimeOriginalPrice: "$498",
    description: "Great for active writers and communication pros.",
    features: [
      "50 transformations per day",
      "10,000 characters per message",
      "100 custom dictionary terms",
      "Premium AI models",
      "High-speed generation",
      "Priority email support",
    ],
    cta: "Unlock Silver",
    chooseCta: "Choose Silver",
    href: "/pricing",
    popular: false,
    borderClass: "border-border/60",
    dailyTransformations: 50,
    maxCharsPerMessage: 10000,
    requestsPerMinute: 10,
    abuseThresholdPer5Min: 25,
    maxDictionaryEntries: 100,
  },
  gold: {
    id: "gold",
    name: "Gold",
    label: "Gold",
    price: "$29.95",
    period: "/month",
    monthlyPrice: "$29.95",
    yearlyPrice: "$23.95",
    annualBilledTotal: "$287.40",
    lifetimePrice: "$349",
    lifetimeOriginalPrice: "$873",
    description: "Unlimited capabilities for power users and creators.",
    features: [
      "Unlimited transformations",
      "Unlimited characters per message",
      "Unlimited custom dictionary terms",
      "Ultra-premium AI models",
      "Instant zero-queue speed",
      "VIP 24/7 dedicated support",
    ],
    cta: "Go Unlimited",
    chooseCta: "Choose Gold",
    href: "/pricing",
    popular: true,
    borderClass: "",
    dailyTransformations: Infinity,
    maxCharsPerMessage: Infinity,
    requestsPerMinute: 30,
    abuseThresholdPer5Min: 50,
    maxDictionaryEntries: Infinity,
  },
} as const;

export const TIERS_LIST: TierConfig[] = [
  TIER_LIMITS.free,
  TIER_LIMITS.silver,
  TIER_LIMITS.gold,
];

export type TierName = keyof typeof TIER_LIMITS;
