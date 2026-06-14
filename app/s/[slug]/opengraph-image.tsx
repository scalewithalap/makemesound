import { ImageResponse } from "next/og";
import { createAdmin } from "@/lib/db/supabase";

export const runtime = "edge";
export const alt = process.env.NEXT_PUBLIC_APP_NAME
  ? `${process.env.NEXT_PUBLIC_APP_NAME} Transformation`
  : "Make Me Sound Transformation";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const TONE_NAMES: Record<string, string> = {
  polite_positive: "Positive Politeness",
  polite_negative: "Negative Politeness",
  polite_off_record: "Off-Record Politeness",
  polite_diplomatic: "Diplomatic Buffering",
  polite_deference: "Respectful Deference",
  flirty_banter: "Playful Banter",
  flirty_tease: "Subtle Teasing",
  flirty_bold: "Bold Confidence",
  flirty_charm: "Warm Charm",
  flirty_innuendo: "Witty Innuendo",
  cool_casual: "Effortlessly Casual",
  cool_detached: "Detached Calm",
  cool_modern: "Modern Vibe",
  cool_understated: "Relaxed Understated",
  cool_sleek: "Sleek Confident",
  romantic_vulnerable: "Deep Vulnerability",
  romantic_warmth: "Affectionate Warmth",
  romantic_devotion: "Passionate Devotion",
  romantic_poetic: "Poetic Softness",
  romantic_intimacy: "Sweet Intimacy",
  angry_urgent: "Urgent Dissatisfaction",
  angry_boundary: "Firm Boundary",
  angry_disappointed: "Disappointed Assertive",
  angry_cold: "Cold Frustration",
  angry_warning: "Stern Warning",
  rude_honest: "Brutally Honest",
  rude_blunt: "Completely Blunt",
  rude_no_filter: "No Filter",
  rude_sarcasm: "Dry Sarcasm",
  rude_dismissal: "Curt Dismissal",
};

interface OgShareRecord {
  messages: {
    raw_text: string;
    polite_text: string;
    tone_setting: string;
  } | null;
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const supabase = createAdmin();
  const { data: share } = await supabase
    .from("shared_outputs")
    .select("messages(raw_text, polite_text, tone_setting)")
    .eq("share_slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  const typedShare = share as unknown as OgShareRecord | null;
  const msg = typedShare?.messages;
  const rawText = msg?.raw_text || "Raw input text";
  const politeText = msg?.polite_text || "Polished output text";
  const toneSetting = msg?.tone_setting || "polite";
  const toneLabel = TONE_NAMES[toneSetting.toLowerCase()] || toneSetting;

  const truncate = (str: string, len = 120) => {
    return str.length > len ? str.slice(0, len) + "..." : str;
  };

  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundImage:
          "linear-gradient(to bottom right, #09090b, #181024, #09090b)",
        padding: "60px 80px",
        color: "white",
        fontFamily: "sans-serif",
      }}
    >
      {/* Top Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "10px",
              backgroundImage:
                "linear-gradient(to top right, #8b5cf6, #6366f1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{ fontSize: "20px", fontWeight: "bold", color: "white" }}
            >
              ✨
            </span>
          </div>
          <span
            style={{
              fontSize: "24px",
              fontWeight: "bold",
              letterSpacing: "-0.5px",
            }}
          >
            {process.env.NEXT_PUBLIC_APP_NAME}
          </span>
        </div>
        <div
          style={{
            padding: "6px 16px",
            backgroundColor: "rgba(139, 92, 246, 0.15)",
            border: "1px solid rgba(139, 92, 246, 0.4)",
            borderRadius: "999px",
            fontSize: "16px",
            fontWeight: "bold",
            color: "#c084fc",
            textTransform: "uppercase",
            letterSpacing: "1px",
          }}
        >
          {toneLabel}
        </div>
      </div>

      {/* Comparison Block */}
      <div
        style={{
          display: "flex",
          gap: "40px",
          width: "100%",
          margin: "40px 0",
        }}
      >
        {/* Before Card */}
        <div
          style={{
            flex: 1,
            backgroundColor: "rgba(255, 255, 255, 0.02)",
            border: "1px solid rgba(255, 255, 255, 0.06)",
            borderRadius: "24px",
            padding: "28px",
            display: "flex",
            flexDirection: "column",
            height: "260px",
          }}
        >
          <span
            style={{
              fontSize: "12px",
              color: "#6b7280",
              fontWeight: "bold",
              textTransform: "uppercase",
              marginBottom: "12px",
            }}
          >
            Before (Raw text)
          </span>
          <p style={{ fontSize: "18px", color: "#9ca3af", lineHeight: "1.6" }}>
            "{truncate(rawText, 120)}"
          </p>
        </div>

        {/* After Card */}
        <div
          style={{
            flex: 1,
            backgroundColor: "rgba(139, 92, 246, 0.04)",
            border: "1px solid rgba(139, 92, 246, 0.15)",
            borderRadius: "24px",
            padding: "28px",
            display: "flex",
            flexDirection: "column",
            height: "260px",
          }}
        >
          <span
            style={{
              fontSize: "12px",
              color: "#a78bfa",
              fontWeight: "bold",
              textTransform: "uppercase",
              marginBottom: "12px",
            }}
          >
            After (Polished)
          </span>
          <p
            style={{
              fontSize: "18px",
              color: "white",
              lineHeight: "1.6",
              fontWeight: "500",
            }}
          >
            "{truncate(politeText, 120)}"
          </p>
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          width: "100%",
          fontSize: "14px",
          color: "#4b5563",
        }}
      >
        <span>
          {process.env.NEXT_PUBLIC_SITE_URL?.replace(/^https?:\/\//, "")}
        </span>
        <span>AI-Powered Communication Tuning</span>
      </div>
    </div>,
    {
      ...size,
    },
  );
}
