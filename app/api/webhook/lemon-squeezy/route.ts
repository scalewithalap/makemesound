import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { createAdmin } from "@/lib/db/supabase";
import { trackEvent } from "@/lib/analytics";

interface LemonSqueezyWebhookPayload {
  meta: {
    event_name: string;
    custom_data?: {
      supabase_user_id?: string;
      target_tier?: string;
      subscription_type?: "subscription" | "lifetime";
    };
  };
  data: {
    id: string;
    type: string;
    attributes: {
      status: string;
      customer_id: number | string;
      store_id: number;
    };
  };
}

// Upgrade a user's profile to a paid tier
async function upgradeUser(
  userId: string,
  tier: string,
  subscriptionType: string,
  customerId: string,
  subscriptionId: string | null
) {
  const supabase = createAdmin();

  const updateData: Record<string, string | null> = {
    subscription_tier: tier,
    subscription_type: subscriptionType,
    payment_gateway_customer_id: customerId,
  };

  if (subscriptionType === "subscription" && subscriptionId) {
    updateData.subscription_id = subscriptionId;
  } else {
    updateData.subscription_id = null;
  }

  const { error } = await supabase
    .from("profiles")
    .update(updateData)
    .eq("id", userId);

  if (error) {
    console.error("Webhook upgrade: Supabase update failed", error);
    throw error;
  } else {
    console.log(`Webhook upgrade: user ${userId} upgraded to ${tier} (${subscriptionType})`);
    await trackEvent("upgrade.completed", { tier, subscriptionType }, userId);
  }
}

// Downgrade a user back to free tier
async function downgradeUser(userId: string) {
  const supabase = createAdmin();

  const { error } = await supabase
    .from("profiles")
    .update({
      subscription_tier: "free",
      subscription_id: null,
      subscription_type: "none",
    })
    .eq("id", userId);

  if (error) {
    console.error("Webhook downgrade: Supabase update failed", error);
    throw error;
  } else {
    console.log(`Webhook downgrade: user ${userId} downgraded to free`);
  }
}

export async function POST(request: Request) {
  try {
    const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;
    if (!secret) {
      console.error("Missing LEMONSQUEEZY_WEBHOOK_SECRET env variable");
      return NextResponse.json({ error: "Webhook secret configuration error" }, { status: 500 });
    }

    const signature = request.headers.get("x-signature") || "";
    if (!signature) {
      return NextResponse.json({ error: "Missing x-signature header" }, { status: 400 });
    }

    // Read raw body for signature verification
    const rawBody = await request.text();

    const hmac = crypto.createHmac("sha256", secret);
    const digest = Buffer.from(hmac.update(rawBody).digest("hex"), "utf8");
    const signatureBuffer = Buffer.from(signature, "utf8");

    if (
      digest.length !== signatureBuffer.length ||
      !crypto.timingSafeEqual(digest, signatureBuffer)
    ) {
      console.error("Invalid signature detected on Lemon Squeezy webhook call");
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody) as LemonSqueezyWebhookPayload;
    const eventName = payload.meta.event_name;
    const customData = payload.meta.custom_data;

    console.log(`Webhook received event: ${eventName}`, JSON.stringify(payload, null, 2));

    const userId = customData?.supabase_user_id;
    const tier = customData?.target_tier;
    const subscriptionType = customData?.subscription_type;

    if (!userId) {
      console.warn("Webhook event received with no supabase_user_id in custom_data. Ignoring database update.");
      return NextResponse.json({ success: true, message: "No user ID mapping found" });
    }

    const customerId = String(payload.data.attributes.customer_id);

    if (eventName === "order_created") {
      // Lifetime upgrades are processed on order_created
      if (subscriptionType === "lifetime" && tier) {
        await upgradeUser(userId, tier, "lifetime", customerId, null);
      }
    } else if (eventName === "subscription_created" || eventName === "subscription_updated") {
      const status = payload.data.attributes.status;
      const subscriptionId = payload.data.id;

      if (status === "active" && tier) {
        await upgradeUser(userId, tier, "subscription", customerId, subscriptionId);
      } else if (status === "expired" || status === "unpaid" || status === "past_due") {
        await downgradeUser(userId);
      }
    } else if (eventName === "subscription_cancelled") {
      // Lemon Squeezy marks subscriptions as cancelled immediately but keeps access active until end of period.
      // We do not downgrade immediately. The downgrade happens when status transitions to 'expired'.
      console.log(`Subscription ${payload.data.id} is scheduled for cancellation at the end of the billing period.`);
    } else if (eventName === "subscription_expired") {
      await downgradeUser(userId);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Webhook processing exception:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
