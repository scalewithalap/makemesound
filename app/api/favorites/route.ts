import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";
import { trackEvent } from "@/lib/analytics";

export async function GET() {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: favorites, error } = await supabase
      .from("favorites")
      .select(`
        id,
        note,
        created_at,
        message_id,
        messages (
          id,
          raw_text,
          polite_text,
          tone_setting,
          created_at,
          conversation_id,
          conversations (
            id,
            title
          )
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching favorites:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(favorites, {
      headers: {
        "Cache-Control": "private, no-cache, must-revalidate",
      },
    });
  } catch (err) {
    console.error("Favorites GET error:", err);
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

    const { messageId, conversationId, note, shareSlug } = await request.json();

    let targetMessageId = messageId;
    if (!targetMessageId && conversationId) {
      const { data: msg } = await supabase
        .from("messages")
        .select("id")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (msg) {
        targetMessageId = msg.id;
      }
    }

    if (!targetMessageId) {
      return NextResponse.json(
        { error: "messageId or valid conversationId parameter is required" },
        { status: 400 }
      );
    }

    // Check if already favorited in the database to prevent duplicate writes
    const { data: existing } = await supabase
      .from("favorites")
      .select("id, message_id")
      .eq("user_id", user.id)
      .eq("message_id", targetMessageId)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ ...existing, isNew: false });
    }

    // Only update/insert database when a new thread is set as fav
    const { data, error } = await supabase
      .from("favorites")
      .insert({
        user_id: user.id,
        message_id: targetMessageId,
        note: note || null,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating favorite:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (shareSlug) {
      await trackEvent("share.imported", { messageId: targetMessageId, shareSlug }, user.id);
    } else {
      await trackEvent("favorite.created", { messageId: targetMessageId }, user.id);
    }

    return NextResponse.json({ ...data, isNew: true });
  } catch (err) {
    console.error("Favorites POST error:", err);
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

    const { favoriteId, messageId, conversationId } = await request.json();

    if (!favoriteId && !messageId && !conversationId) {
      return NextResponse.json(
        { error: "Either favoriteId, messageId, or conversationId must be provided" },
        { status: 400 }
      );
    }

    let query = supabase.from("favorites").delete();

    if (favoriteId) {
      query = query.eq("id", favoriteId).eq("user_id", user.id);
    } else if (messageId) {
      query = query.eq("message_id", messageId).eq("user_id", user.id);
    } else if (conversationId) {
      const { data: msgs } = await supabase
        .from("messages")
        .select("id")
        .eq("conversation_id", conversationId);
      const msgIds = msgs?.map((m) => m.id) || [];
      if (msgIds.length > 0) {
        query = query.in("message_id", msgIds).eq("user_id", user.id);
      } else {
        return NextResponse.json({ success: true });
      }
    }

    const { error } = await query;

    if (error) {
      console.error("Error deleting favorite:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Favorites DELETE error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
