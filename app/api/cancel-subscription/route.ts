import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";
import { lemonSqueezySetup, cancelSubscription } from "@lemonsqueezy/lemonsqueezy.js";

export async function POST(request: Request) {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { reason, comment, acceptedOffer } = await request.json();

    if (!reason) {
      return NextResponse.json(
        { error: "Reason parameter is required" },
        { status: 400 },
      );
    }

    // Save cancellation feedback to Supabase profiles table
    const feedback = {
      reason,
      comment: comment || null,
      acceptedOffer: !!acceptedOffer,
      timestamp: new Date().toISOString(),
    };

    const { error: profileError } = await supabase
      .from("profiles")
      .update({ cancellation_feedback: feedback })
      .eq("id", user.id);

    if (profileError) {
      console.error(
        "Error saving cancellation feedback to profile:",
        profileError,
      );
    }

    // If they accepted the offer, keep their plan and do not cancel subscription
    if (acceptedOffer) {
      return NextResponse.json({
        success: true,
        message: "Offer accepted. Subscription preserved.",
      });
    }

    // Otherwise, execute Lemon Squeezy API subscription cancellation
    const { data: profile } = await supabase
      .from("profiles")
      .select("subscription_id")
      .eq("id", user.id)
      .single();

    const subscriptionId = profile?.subscription_id;

    if (!subscriptionId) {
      // Free user or lifetime user: no active recurring subscription to cancel
      return NextResponse.json({
        success: true,
        message: "Feedback recorded. No active subscription found to cancel.",
      });
    }

    // Initialize Lemon Squeezy SDK
    lemonSqueezySetup({
      apiKey: process.env.LEMONSQUEEZY_API_KEY!,
    });

    // Cancel the subscription via Lemon Squeezy (scheduled to cancel at period end)
    const { data: subscription, error: cancelError } = await cancelSubscription(
      subscriptionId
    );

    if (cancelError) {
      console.error("Lemon Squeezy cancel subscription error:", cancelError);
      return NextResponse.json(
        { error: cancelError.message || "Failed to cancel subscription via Lemon Squeezy" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Subscription successfully scheduled for cancellation.",
      subscription,
    });
  } catch (err) {
    console.error("Cancel subscription error:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
