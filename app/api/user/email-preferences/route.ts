import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";

export async function GET() {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch user preferences, fallback if not found
    const { data, error } = await supabase
      .from("email_preferences")
      .select("weekly_digest, marketing_emails")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Failed to query email preferences:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      weeklyDigest: data ? data.weekly_digest : true,
      marketingEmails: data ? data.marketing_emails : false,
    });
  } catch (err) {
    console.error("Email preferences GET exception:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { weeklyDigest, marketingEmails } = await request.json();

    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (weeklyDigest !== undefined) {
      updateData.weekly_digest = !!weeklyDigest;
    }
    if (marketingEmails !== undefined) {
      updateData.marketing_emails = !!marketingEmails;
    }

    // If they opt out of weekly digest, log the unsubscribed timestamp
    if (weeklyDigest === false) {
      updateData.unsubscribed_at = new Date().toISOString();
    } else if (weeklyDigest === true) {
      updateData.unsubscribed_at = null;
    }

    const { data, error } = await supabase
      .from("email_preferences")
      .upsert({
        user_id: user.id,
        ...updateData,
      })
      .select()
      .single();

    if (error) {
      console.error("Failed to update email preferences:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error("Email preferences POST exception:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
