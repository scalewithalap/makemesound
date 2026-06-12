import { createServer } from "@/lib/supabase";
import PricingClient from "./pricing-client";

export const metadata = {
  title: "Pricing | Make Me Sound",
  description: "Upgrade your plan to translate more drafts with premium AI models.",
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

  // Read product IDs from environment variables
  const productIds = {
    silverMonthly: process.env.DODO_SILVER_MONTHLY_PRODUCT_ID || "",
    silverAnnual: process.env.DODO_SILVER_ANNUAL_PRODUCT_ID || "",
    silverLifetime: process.env.DODO_SILVER_LIFETIME_PRODUCT_ID || "",
    goldMonthly: process.env.DODO_GOLD_MONTHLY_PRODUCT_ID || "",
    goldAnnual: process.env.DODO_GOLD_ANNUAL_PRODUCT_ID || "",
    goldLifetime: process.env.DODO_GOLD_LIFETIME_PRODUCT_ID || "",
  };

  const dodoMode = (process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode" ? "live" : "test") as "test" | "live";

  return (
    <PricingClient
      initialTier={tier}
      isLoggedIn={isLoggedIn}
      productIds={productIds}
      dodoMode={dodoMode}
    />
  );
}
