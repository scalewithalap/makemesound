import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";
import { trackEvent } from "@/lib/analytics";
import { TIER_LIMITS, TierName } from "@/lib/config/tier-limits";

export async function GET() {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: entries, error } = await supabase
      .from("dictionary_entries")
      .select("*")
      .eq("user_id", user.id)
      .order("is_starred", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching dictionary entries:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("subscription_tier")
      .eq("id", user.id)
      .single();

    const tier = profile?.subscription_tier?.toLowerCase() || "free";

    return new NextResponse(JSON.stringify(entries), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "x-user-tier": tier,
      },
    });
  } catch (err) {
    console.error("Dictionary GET error:", err);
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

    const body = await request.json();
    const { word, category, preservation_note, correct_spelling, alternatives, is_starred } = body;

    if (!word) {
      return NextResponse.json(
        { error: "Word parameter is required" },
        { status: 400 }
      );
    }

    if (word.length > 60) {
      return NextResponse.json(
        { error: "Word cannot exceed 60 characters" },
        { status: 400 }
      );
    }

    // Retrieve user's tier
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("subscription_tier")
      .eq("id", user.id)
      .single();

    if (profileError) {
      console.error("Error fetching profile for tier check:", profileError);
    }

    let tier = (profile?.subscription_tier?.toLowerCase() || "free") as TierName;
    if (tier !== "free" && tier !== "silver" && tier !== "gold") {
      tier = "free";
    }

    const limit = TIER_LIMITS[tier].maxDictionaryEntries;

    if (limit !== Infinity) {
      // Count existing entries
      const { count, error: countError } = await supabase
        .from("dictionary_entries")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      if (countError) {
        console.error("Error counting dictionary entries:", countError);
        return NextResponse.json({ error: countError.message }, { status: 500 });
      }

      if (count !== null && count >= limit) {
        return NextResponse.json(
          {
            error: "dictionary_limit",
            limit,
            used: count,
            tier,
          },
          { status: 403 }
        );
      }
    }

    const { data, error } = await supabase
      .from("dictionary_entries")
      .insert({
        user_id: user.id,
        word,
        category: category || "general",
        preservation_note: preservation_note || null,
        correct_spelling: correct_spelling || null,
        alternatives: alternatives || null,
        is_starred: is_starred || false,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating dictionary entry:", error);
      // Check if duplicate key violation (23505)
      if (error.code === "23505") {
        return NextResponse.json(
          { error: `The word "${word}" is already in your dictionary.` },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await trackEvent("dictionary.word_added", { word, category: category || "general" }, user.id);

    return NextResponse.json(data);
  } catch (err) {
    console.error("Dictionary POST error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { id, word, category, preservation_note, correct_spelling, alternatives, is_starred } = body;

    if (!id) {
      return NextResponse.json(
        { error: "id parameter is required" },
        { status: 400 }
      );
    }

    if (word && word.length > 60) {
      return NextResponse.json(
        { error: "Word cannot exceed 60 characters" },
        { status: 400 }
      );
    }

    const updateFields: Record<string, string | string[] | boolean | null> = {
      updated_at: new Date().toISOString(),
    };

    if (word !== undefined) updateFields.word = word;
    if (category !== undefined) updateFields.category = category;
    if (preservation_note !== undefined) updateFields.preservation_note = preservation_note;
    if (correct_spelling !== undefined) updateFields.correct_spelling = correct_spelling;
    if (alternatives !== undefined) updateFields.alternatives = alternatives;
    if (is_starred !== undefined) updateFields.is_starred = is_starred;

    const { data, error } = await supabase
      .from("dictionary_entries")
      .update(updateFields)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("Error updating dictionary entry:", error);
      if (error.code === "23505") {
        return NextResponse.json(
          { error: `The word "${word}" is already in your dictionary.` },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await trackEvent("dictionary.word_updated", { wordId: id }, user.id);

    return NextResponse.json(data);
  } catch (err) {
    console.error("Dictionary PUT error:", err);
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

    const body = await request.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { error: "id parameter is required" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("dictionary_entries")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      console.error("Error deleting dictionary entry:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await trackEvent("dictionary.word_removed", { wordId: id }, user.id);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Dictionary DELETE error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
