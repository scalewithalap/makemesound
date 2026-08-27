import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";
import {
  lemonSqueezySetup,
  createCheckout,
} from "@lemonsqueezy/lemonsqueezy.js";
import { trackEvent } from "@/lib/analytics";

// Variant ID → tier mapping for webhook metadata
const VARIANT_TIER_MAP: Record<
  string,
  { tier: string; type: "subscription" | "lifetime" }
> = {
  [process.env.LEMONSQUEEZY_SILVER_MONTHLY_VARIANT_ID!]: {
    tier: "silver",
    type: "subscription",
  },
  [process.env.LEMONSQUEEZY_SILVER_ANNUAL_VARIANT_ID!]: {
    tier: "silver",
    type: "subscription",
  },
  [process.env.LEMONSQUEEZY_SILVER_LIFETIME_VARIANT_ID!]: {
    tier: "silver",
    type: "lifetime",
  },
  [process.env.LEMONSQUEEZY_GOLD_MONTHLY_VARIANT_ID!]: {
    tier: "gold",
    type: "subscription",
  },
  [process.env.LEMONSQUEEZY_GOLD_ANNUAL_VARIANT_ID!]: {
    tier: "gold",
    type: "subscription",
  },
  [process.env.LEMONSQUEEZY_GOLD_LIFETIME_VARIANT_ID!]: {
    tier: "gold",
    type: "lifetime",
  },
};

export async function POST(request: Request) {
  try {
    // Authenticate the user
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    let productId = body.productId;
    const { tier, interval } = body;

    if (!productId && tier && interval) {
      if (tier.toLowerCase() === "silver") {
        if (interval === "monthly") {
          productId = process.env.LEMONSQUEEZY_SILVER_MONTHLY_VARIANT_ID;
        } else if (interval === "annual" || interval === "yearly") {
          productId = process.env.LEMONSQUEEZY_SILVER_ANNUAL_VARIANT_ID;
        } else if (interval === "lifetime") {
          productId = process.env.LEMONSQUEEZY_SILVER_LIFETIME_VARIANT_ID;
        }
      } else if (tier.toLowerCase() === "gold") {
        if (interval === "monthly") {
          productId = process.env.LEMONSQUEEZY_GOLD_MONTHLY_VARIANT_ID;
        } else if (interval === "annual" || interval === "yearly") {
          productId = process.env.LEMONSQUEEZY_GOLD_ANNUAL_VARIANT_ID;
        } else if (interval === "lifetime") {
          productId = process.env.LEMONSQUEEZY_GOLD_LIFETIME_VARIANT_ID;
        }
      }
    }

    if (!productId) {
      return NextResponse.json(
        { error: "Missing required parameter: productId or tier/interval" },
        { status: 400 },
      );
    }

    // Resolve the tier + type from the variant ID
    const productMeta = VARIANT_TIER_MAP[productId];
    if (!productMeta) {
      return NextResponse.json(
        { error: "Invalid variant ID" },
        { status: 400 },
      );
    }

    // Initialize Lemon Squeezy SDK
    lemonSqueezySetup({
      apiKey: process.env.LEMONSQUEEZY_API_KEY!,
    });

    const storeId = process.env.LEMONSQUEEZY_STORE_ID!;
    if (!storeId) {
      return NextResponse.json(
        { error: "Missing LEMONSQUEEZY_STORE_ID config" },
        { status: 500 },
      );
    }

    // Create a checkout session using Lemon Squeezy SDK
    const { data: checkout, error: checkoutError } = await createCheckout(
      storeId,
      productId,
      {
        checkoutData: {
          email: user.email!,
          name: user.email!.split("@")[0],
          custom: {
            supabase_user_id: user.id,
            target_tier: productMeta.tier,
            subscription_type: productMeta.type,
          },
        },
        productOptions: {
          redirectUrl: `${process.env.NEXT_PUBLIC_SITE_URL}/checkout/success`,
        },
        checkoutOptions: {
          embed: true,
          media: false,
          logo: true,
        },
      },
    );

    if (checkoutError || !checkout) {
      console.error("Lemon Squeezy checkout error:", checkoutError);
      return NextResponse.json(
        {
          error: checkoutError?.message || "Failed to create checkout session",
        },
        { status: 400 },
      );
    }

    const checkoutUrl = checkout.data.attributes.url;
    const sessionId = checkout.data.id;

    await trackEvent(
      "upgrade.initiated",
      { productId, tier: productMeta.tier, type: productMeta.type, sessionId },
      user.id,
    );

    return NextResponse.json({
      checkout_url: checkoutUrl,
      session_id: sessionId,
    });
  } catch (err) {
    console.error("Error creating checkout session:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
