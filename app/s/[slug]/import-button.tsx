"use client";
 
import React, { useState } from "react";
import { Check, Copy, Heart, Loader2 } from "lucide-react";

interface ImportButtonProps {
  messageId: string;
  isLoggedIn: boolean;
  text: string;
  shareSlug?: string;
}

export default function ImportButton({ messageId, isLoggedIn, text, shareSlug }: ImportButtonProps) {
  const [copied, setCopied] = useState(false);
  const [imported, setImported] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleImport = async () => {
    if (!isLoggedIn) return;
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messageId, shareSlug }),
      });

      if (res.ok) {
        setImported(true);
        setMessage("Saved to your favorites! ❤️");
      } else {
        const data = await res.json();
        throw new Error(data.error || "Failed to import");
      }
    } catch (err) {
      console.error(err);
      const errMsg = err instanceof Error ? err.message : String(err);
      setMessage(errMsg || "Failed to save to favorites.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between gap-3 w-full">
        {isLoggedIn ? (
          <button
            onClick={handleImport}
            disabled={loading || imported}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
              imported
                ? "bg-emerald-950/40 border border-emerald-900 text-emerald-400 cursor-default"
                : "bg-violet-650 hover:bg-violet-750 text-white shadow-violet-900/10"
            }`}
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Importing...
              </>
            ) : imported ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Imported to Dashboard
              </>
            ) : (
              <>
                <Heart className="w-3.5 h-3.5 fill-current" />
                Import to My Dashboard
              </>
            )}
          </button>
        ) : (
          <span className="text-[10px] text-zinc-550">
            Log in to import this output to your dashboard
          </span>
        )}

        <button
          onClick={handleCopy}
          className="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy Output
            </>
          )}
        </button>
      </div>

      {message && (
        <p className={`text-[10px] ${imported ? "text-emerald-400" : "text-rose-400"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
