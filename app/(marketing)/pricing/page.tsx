import { createServer } from "@/lib/db/supabase";
import PricingClient from "@/components/pricing/pricing-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: `Pricing | ${process.env.NEXT_PUBLIC_APP_NAME}`,
  description:
    "Upgrade your plan to translate more drafts with premium AI models.",
};

export default async function PricingPage() {
  let user = null;
  let tier = "free";
  let isLoggedIn = false;

  try {
    const supabase = await createServer();
    const { data } = await supabase.auth.getUser();
    user = data.user;

    if (user) {
      isLoggedIn = true;
      const { data: profile } = await supabase
        .from("profiles")
        .select("subscription_tier")
        .eq("id", user.id)
        .single();

      if (profile?.subscription_tier) {
        tier = profile.subscription_tier;
      }
    }
  } catch (error) {
    console.error("Error retrieving user profile for pricing page:", error);
  }

  // Read Lemon Squeezy variant IDs from environment variables
  const variantIds = {
    silverMonthly: process.env.LEMONSQUEEZY_SILVER_MONTHLY_VARIANT_ID!,
    silverAnnual: process.env.LEMONSQUEEZY_SILVER_ANNUAL_VARIANT_ID!,
    silverLifetime: process.env.LEMONSQUEEZY_SILVER_LIFETIME_VARIANT_ID!,
    goldMonthly: process.env.LEMONSQUEEZY_GOLD_MONTHLY_VARIANT_ID!,
    goldAnnual: process.env.LEMONSQUEEZY_GOLD_ANNUAL_VARIANT_ID!,
    goldLifetime: process.env.LEMONSQUEEZY_GOLD_LIFETIME_VARIANT_ID!,
  };

  return (
    <PricingClient
      initialTier={tier}
      isLoggedIn={isLoggedIn}
      variantIds={variantIds}
    />
  );
}
