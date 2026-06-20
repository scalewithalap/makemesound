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

    const { data: entries, error } = await supabase
      .from("library")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching library entries:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(entries);
  } catch (err) {
    console.error("Library GET error:", err);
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

    const { rawInput, generatedText, parentTone, subTone } =
      await request.json();

    if (!rawInput || !generatedText || !parentTone || !subTone) {
      return NextResponse.json(
        {
          error:
            "Missing required parameters (rawInput, generatedText, parentTone, subTone)",
        },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("library")
      .insert({
        user_id: user.id,
        raw_input: rawInput,
        generated_text: generatedText,
        parent_tone: parentTone,
        sub_tone: subTone,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating library entry:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await trackEvent(
      "library.added",
      { entryId: data.id, parentTone, subTone },
      user.id,
    );

    return NextResponse.json(data);
  } catch (err) {
    console.error("Library POST error:", err);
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

    const { searchParams } = new URL(request.url);
    let id = searchParams.get("id");

    if (!id) {
      try {
        const body = await request.json();
        id = body.id;
      } catch {
        // no body
      }
    }

    if (!id) {
      return NextResponse.json(
        { error: "Library entry id is required" },
        { status: 400 },
      );
    }

    const { error } = await supabase
      .from("library")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      console.error("Error deleting library entry:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await trackEvent("library.deleted", { entryId: id }, user.id);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Library DELETE error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
