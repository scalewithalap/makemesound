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
          created_at
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching favorites:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(favorites);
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

    const { messageId, note, shareSlug } = await request.json();

    if (!messageId) {
      return NextResponse.json(
        { error: "messageId parameter is required" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("favorites")
      .insert({
        user_id: user.id,
        message_id: messageId,
        note: note || null,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating favorite:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (shareSlug) {
      await trackEvent("share.imported", { messageId, shareSlug }, user.id);
    } else {
      await trackEvent("favorite.created", { messageId }, user.id);
    }

    return NextResponse.json(data);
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

    const { favoriteId, messageId } = await request.json();

    if (!favoriteId && !messageId) {
      return NextResponse.json(
        { error: "Either favoriteId or messageId must be provided" },
        { status: 400 }
      );
    }

    let query = supabase.from("favorites").delete();

    if (favoriteId) {
      query = query.eq("id", favoriteId).eq("user_id", user.id);
    } else if (messageId) {
      query = query.eq("message_id", messageId).eq("user_id", user.id);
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
