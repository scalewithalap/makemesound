import { NextResponse } from "next/server";
import { createServer } from "@/lib/db/supabase";
import { consumeStreakFreeze } from "@/lib/services/streaks";

export async function POST() {
  try {
    const supabase = await createServer();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await consumeStreakFreeze(user.id);
    if (!result) {
      return NextResponse.json(
        { error: "No freezes remaining or failed to use streak freeze" },
        { status: 400 }
      );
    }

    return NextResponse.json(result);
  } catch (err) {
    console.error("Streak freeze POST error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
