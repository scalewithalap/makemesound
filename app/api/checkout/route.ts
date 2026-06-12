import { NextResponse } from "next/server";
import { createServer } from "@/lib/supabase";
import DodoPayments from "dodopayments";

// Product ID → tier mapping for webhook metadata
const PRODUCT_TIER_MAP: Record<string, { tier: string; type: "subscription" | "lifetime" }> = {
  [process.env.DODO_SILVER_MONTHLY_PRODUCT_ID!]: { tier: "silver", type: "subscription" },
  [process.env.DODO_SILVER_ANNUAL_PRODUCT_ID!]: { tier: "silver", type: "subscription" },
  [process.env.DODO_SILVER_LIFETIME_PRODUCT_ID!]: { tier: "silver", type: "lifetime" },
  [process.env.DODO_GOLD_MONTHLY_PRODUCT_ID!]: { tier: "gold", type: "subscription" },
  [process.env.DODO_GOLD_ANNUAL_PRODUCT_ID!]: { tier: "gold", type: "subscription" },
  [process.env.DODO_GOLD_LIFETIME_PRODUCT_ID!]: { tier: "gold", type: "lifetime" },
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

    const { productId } = await request.json();

    if (!productId) {
      return NextResponse.json(
        { error: "Missing required parameter: productId" },
        { status: 400 }
      );
    }

    // Resolve the tier + type from the product ID
    const productMeta = PRODUCT_TIER_MAP[productId];
    if (!productMeta) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }

    // Initialize Dodo Payments client
    const client = new DodoPayments({
      bearerToken: process.env.DODO_PAYMENTS_API_KEY!,
      environment: (process.env.DODO_PAYMENTS_ENVIRONMENT as "test_mode" | "live_mode") || "test_mode",
    });

    // Create a checkout session with the Dodo Payments SDK
    const checkoutSession = await client.checkoutSessions.create({
      product_cart: [{ product_id: productId, quantity: 1 }],
      customer: {
        email: user.email!,
        name: user.email!.split("@")[0],
      },
      return_url: process.env.DODO_PAYMENTS_RETURN_URL || "http://localhost:3000/dashboard",
      metadata: {
        supabase_user_id: user.id,
        target_tier: productMeta.tier,
        subscription_type: productMeta.type,
      },
    });

    return NextResponse.json({
      checkout_url: checkoutSession.checkout_url,
      session_id: checkoutSession.session_id,
    });
  } catch (err) {
    console.error("Error creating checkout session:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
