import { Webhooks } from "@dodopayments/nextjs";
import { createAdmin } from "@/lib/supabase";
import type { WebhookPayload } from "@dodopayments/core/schemas";

// Shared payload shape for our helper extractors.
// Every event in WebhookPayload has `type`, `data.metadata`, `data.customer`, etc.
// We use a structural interface so we can pass any event payload uniformly.
interface DodoEventPayload {
  type: string;
  data: {
    metadata: Record<string, unknown>;
    customer?: {
      customer_id: string;
      email: string;
      name: string;
    };
    customer_id?: string;
    subscription_id?: string;
    payment_id?: string;
  };
}

// Helper: resolve Supabase user ID from webhook payload metadata
function getUserIdFromPayload(payload: DodoEventPayload): string | null {
  // The metadata we attached during checkout session creation
  const id = payload?.data?.metadata?.supabase_user_id;
  return typeof id === "string" ? id : null;
}

// Helper: resolve tier from webhook payload metadata
function getTierFromPayload(payload: DodoEventPayload): string | null {
  const tier = payload?.data?.metadata?.target_tier;
  return typeof tier === "string" ? tier : null;
}

// Helper: resolve subscription type from webhook payload metadata
function getSubscriptionTypeFromPayload(payload: DodoEventPayload): "subscription" | "lifetime" | null {
  const type = payload?.data?.metadata?.subscription_type;
  if (type === "subscription" || type === "lifetime") return type;
  return null;
}

// Helper: get customer ID from payload
function getCustomerIdFromPayload(payload: DodoEventPayload): string | null {
  return payload?.data?.customer?.customer_id || payload?.data?.customer_id || null;
}

// Helper: get subscription ID from payload
function getSubscriptionIdFromPayload(payload: DodoEventPayload): string | null {
  return payload?.data?.subscription_id || payload?.data?.payment_id || null;
}

// Upgrade a user's profile to a paid tier
async function upgradeUser(payload: DodoEventPayload) {
  const userId = getUserIdFromPayload(payload);
  const tier = getTierFromPayload(payload);
  const subscriptionType = getSubscriptionTypeFromPayload(payload);
  const customerId = getCustomerIdFromPayload(payload);
  const subscriptionId = getSubscriptionIdFromPayload(payload);

  if (!userId || !tier) {
    console.error("Webhook upgrade: missing userId or tier in payload metadata", {
      userId,
      tier,
      payloadType: payload?.type,
    });
    return;
  }

  const supabase = createAdmin();

  const updateData: Record<string, string | null> = {
    subscription_tier: tier,
    subscription_type: subscriptionType || "subscription",
  };

  if (customerId) {
    updateData.dodo_customer_id = customerId;
  }

  if (subscriptionType === "subscription" && subscriptionId) {
    updateData.subscription_id = subscriptionId;
  }

  const { error } = await supabase
    .from("profiles")
    .update(updateData)
    .eq("id", userId);

  if (error) {
    console.error("Webhook upgrade: Supabase update failed", error);
  } else {
    console.log(`Webhook upgrade: user ${userId} upgraded to ${tier} (${subscriptionType})`);
  }
}

// Downgrade a user back to free tier
async function downgradeUser(payload: DodoEventPayload) {
  const userId = getUserIdFromPayload(payload);

  if (!userId) {
    console.error("Webhook downgrade: missing userId in payload metadata", {
      payloadType: payload?.type,
    });
    return;
  }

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
  } else {
    console.log(`Webhook downgrade: user ${userId} downgraded to free`);
  }
}

export const POST = Webhooks({
  webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY!,

  // Successful one-time payment (lifetime purchases)
  onPaymentSucceeded: async (payload) => {
    console.log("Webhook: payment.succeeded", JSON.stringify(payload, null, 2));
    const eventPayload = payload as unknown as DodoEventPayload;
    const subscriptionType = getSubscriptionTypeFromPayload(eventPayload);

    // Only handle lifetime (one-time) payments here;
    // subscription payments are handled via onSubscriptionActive
    if (subscriptionType === "lifetime") {
      await upgradeUser(eventPayload);
    }
  },

  // Subscription activated (first payment or reactivation)
  onSubscriptionActive: async (payload) => {
    console.log("Webhook: subscription.active", JSON.stringify(payload, null, 2));
    await upgradeUser(payload as unknown as DodoEventPayload);
  },

  // Subscription renewed (recurring billing success)
  onSubscriptionRenewed: async (payload) => {
    console.log("Webhook: subscription.renewed", JSON.stringify(payload, null, 2));
    // Confirm the tier is still correct (idempotent)
    await upgradeUser(payload as unknown as DodoEventPayload);
  },

  // Subscription cancelled by user or admin
  onSubscriptionCancelled: async (payload) => {
    console.log("Webhook: subscription.cancelled", JSON.stringify(payload, null, 2));
    await downgradeUser(payload as unknown as DodoEventPayload);
  },

  // Subscription expired (end of billing period after cancellation)
  onSubscriptionExpired: async (payload) => {
    console.log("Webhook: subscription.expired", JSON.stringify(payload, null, 2));
    await downgradeUser(payload as unknown as DodoEventPayload);
  },

  // Subscription payment failed
  onSubscriptionFailed: async (payload) => {
    console.log("Webhook: subscription.failed", JSON.stringify(payload, null, 2));
    await downgradeUser(payload as unknown as DodoEventPayload);
  },

  // Subscription put on hold (e.g., payment issues)
  onSubscriptionOnHold: async (payload) => {
    console.log("Webhook: subscription.on_hold", JSON.stringify(payload, null, 2));
    // Keep user on their tier for now but log it for monitoring
    // Could optionally downgrade after a grace period
  },

  // Generic payload handler for logging/debugging
  onPayload: async (payload: WebhookPayload) => {
    console.log("Webhook: received event", payload?.type);
  },
});
