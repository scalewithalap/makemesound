import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";
import {
  lemonSqueezySetup,
  getSubscription,
  getCustomer,
} from "@lemonsqueezy/lemonsqueezy.js";

export async function GET() {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("subscription_id, payment_gateway_customer_id")
      .eq("id", user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Initialize Lemon Squeezy SDK
    lemonSqueezySetup({
      apiKey: process.env.LEMONSQUEEZY_API_KEY!,
    });

    let portalUrl: string | null = null;

    if (profile.subscription_id) {
      const { data: subscription, error: subError } = await getSubscription(
        profile.subscription_id,
      );

      if (subError) {
        console.error(
          "Error fetching subscription from Lemon Squeezy:",
          subError,
        );
      } else {
        portalUrl =
          subscription?.data?.attributes?.urls?.customer_portal || null;
      }
    }

    // Fallback to customer level portal if no active subscription or failed to fetch
    if (!portalUrl && profile.payment_gateway_customer_id) {
      const { data: customer, error: custError } = await getCustomer(
        profile.payment_gateway_customer_id,
      );

      if (custError) {
        console.error("Error fetching customer from Lemon Squeezy:", custError);
      } else {
        portalUrl = customer?.data?.attributes?.urls?.customer_portal || null;
      }
    }

    if (!portalUrl) {
      console.warn(
        "Could not retrieve portal URL for user. Redirecting back to dashboard.",
      );
      return NextResponse.redirect(
        new URL(
          "/dashboard",
          process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
        ),
      );
    }

    return NextResponse.redirect(portalUrl);
  } catch (err) {
    console.error("Customer portal redirect exception:", err);
    return NextResponse.redirect(
      new URL(
        "/dashboard",
        process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
      ),
    );
  }
}
