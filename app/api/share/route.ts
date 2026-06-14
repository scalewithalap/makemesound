import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";
import { randomBytes } from "crypto";
import { trackEvent } from "@/lib/analytics";

function generateSlug(length = 8) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = randomBytes(length);
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars[bytes[i] % chars.length];
  }
  return result;
}

export async function GET() {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data, error } = await supabase
      .from("shared_outputs")
      .select("message_id, share_slug")
      .eq("user_id", user.id)
      .eq("is_active", true);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data || []);
  } catch {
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

    const { messageId } = await request.json();

    if (!messageId) {
      return NextResponse.json(
        { error: "messageId parameter is required" },
        { status: 400 },
      );
    }

    // Check if an active shared_output already exists for this message
    const { data: existing } = await supabase
      .from("shared_outputs")
      .select("share_slug")
      .eq("message_id", messageId)
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({
        shareUrl: `/s/${existing.share_slug}`,
        slug: existing.share_slug,
      });
    }

    // Generate a unique slug
    let slug = "";
    let attempts = 0;
    while (attempts < 5) {
      slug = generateSlug(8);
      const { data: duplicate } = await supabase
        .from("shared_outputs")
        .select("id")
        .eq("share_slug", slug)
        .maybeSingle();

      if (!duplicate) break;
      attempts++;
    }
    // Insert new share
    const { error } = await supabase
      .from("shared_outputs")
      .insert({
        user_id: user.id,
        message_id: messageId,
        share_slug: slug,
        is_active: true,
      });

    if (error) {
      console.error("Error creating shared output:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await trackEvent("share.created", { messageId, slug }, user.id);

    return NextResponse.json({
      shareUrl: `/s/${slug}`,
      slug: slug,
    });
  } catch (err) {
    console.error("Share POST error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { messageId, slug } = await request.json();

    if (!messageId && !slug) {
      return NextResponse.json(
        { error: "Either messageId or slug is required" },
        { status: 400 },
      );
    }

    let query = supabase.from("shared_outputs").update({ is_active: false });

    if (messageId) {
      query = query.eq("message_id", messageId).eq("user_id", user.id);
    } else if (slug) {
      query = query.eq("share_slug", slug).eq("user_id", user.id);
    }

    const { error } = await query;

    if (error) {
      console.error("Error deactivating share:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Share DELETE error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
