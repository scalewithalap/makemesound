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

    const { data: templates, error } = await supabase
      .from("templates")
      .select("*")
      .eq("user_id", user.id)
      .order("use_count", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching templates:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(templates);
  } catch (err) {
    console.error("Templates GET error:", err);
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

    const { name, inputText, toneSetting, parentTone, icon } = await request.json();

    if (!name || !inputText || !toneSetting || !parentTone) {
      return NextResponse.json(
        { error: "Missing required parameters (name, inputText, toneSetting, parentTone)" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("templates")
      .insert({
        user_id: user.id,
        name,
        input_text: inputText,
        tone_setting: toneSetting,
        parent_tone: parentTone,
        icon: icon || "📝",
        use_count: 0,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating template:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await trackEvent("template.created", { templateId: data.id, name, toneSetting }, user.id);

    return NextResponse.json(data);
  } catch (err) {
    console.error("Templates POST error:", err);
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
    const { id, name, inputText, toneSetting, parentTone, icon, incrementUseCount } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Template id is required" },
        { status: 400 }
      );
    }

    const updateData: {
      use_count?: number;
      name?: string;
      input_text?: string;
      tone_setting?: string;
      parent_tone?: string;
      icon?: string;
      updated_at?: string;
    } = {};

    if (incrementUseCount) {
      // Fetch current use_count first to increment it
      const { data: current, error: getError } = await supabase
        .from("templates")
        .select("use_count")
        .eq("id", id)
        .eq("user_id", user.id)
        .single();
      
      if (!getError && current) {
        updateData.use_count = (current.use_count || 0) + 1;
      }
    } else {
      if (name !== undefined) updateData.name = name;
      if (inputText !== undefined) updateData.input_text = inputText;
      if (toneSetting !== undefined) updateData.tone_setting = toneSetting;
      if (parentTone !== undefined) updateData.parent_tone = parentTone;
      if (icon !== undefined) updateData.icon = icon;
    }

    updateData.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from("templates")
      .update(updateData)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single();

    if (error) {
      console.error("Error updating template:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (incrementUseCount) {
      await trackEvent("template.used", { templateId: id }, user.id);
    }

    return NextResponse.json(data);
  } catch (err) {
    console.error("Templates PUT error:", err);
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
        { error: "Template id parameter is required" },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("templates")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      console.error("Error deleting template:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Templates DELETE error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
