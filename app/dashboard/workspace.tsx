"use client";

import React, { useState, useTransition, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { initiateConversation } from "./actions";
import { Sparkles, Copy, Check, RotateCcw, AlertCircle, Loader2 } from "lucide-react";

interface Message {
  id: string;
  raw_text: string;
  polite_text: string;
  tone_setting: string;
  created_at: string;
}

interface WorkspaceProps {
  initialConversationId?: string;
  initialMessages?: Message[];
}

const TONE_PRESETS = [
  { value: "polite", label: "Polite" },
  { value: "flirty", label: "Flirty" },
  { value: "cool", label: "Cool" },
  { value: "romantic", label: "Romantic" },
  { value: "angry", label: "Angry" },
  { value: "rude", label: "Rude" },
];

const EMPTY_MESSAGES: Message[] = [];

export default function Workspace({
  initialConversationId,
  initialMessages = EMPTY_MESSAGES,
}: WorkspaceProps) {
  const router = useRouter();
  const [conversationId, setConversationId] = useState<string | undefined>(
    initialConversationId
  );
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [rawText, setRawText] = useState("");
  const [toneSetting, setToneSetting] = useState(TONE_PRESETS[0].value);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedOutput, setStreamedOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  const [isPending, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);

  const [prevInitialMessages, setPrevInitialMessages] = useState(initialMessages);
  const [prevInitialConversationId, setPrevInitialConversationId] = useState(initialConversationId);

  if (initialMessages !== prevInitialMessages || initialConversationId !== prevInitialConversationId) {
    setPrevInitialMessages(initialMessages);
    setPrevInitialConversationId(initialConversationId);
    setMessages(initialMessages);
    setConversationId(initialConversationId);
  }

  // Scroll to bottom on new messages or active stream updates
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamedOutput, isStreaming]);

  const getToneLabel = (val: string) => {
    const tone = TONE_PRESETS.find((t) => t.value === val.toLowerCase());
    return tone ? tone.label : val;
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };

  const handleRegenerate = (msg: Message) => {
    setRawText(msg.raw_text);
    const legacyMap: Record<string, string> = {
      "Executive Direct": "polite",
      "Passive-Aggressive Clean": "rude",
      "Client-Facing Shield": "polite",
    };
    const tone = msg.tone_setting;
    setToneSetting(legacyMap[tone] || tone.toLowerCase());
    // Smooth scroll to the input area
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedText = rawText.trim();
    if (!trimmedText) {
      setError("Please enter some text to translate.");
      return;
    }

    setIsStreaming(true);
    setStreamedOutput("");

    let activeId = conversationId;

    try {
      // Step 1: Initiate conversation if it's a new chat session
      if (!activeId) {
        let newId: string | null = null;
        
        // Wait for server action to create conversation & generate title
        await new Promise<void>((resolve, reject) => {
          startTransition(async () => {
            try {
              newId = await initiateConversation(trimmedText);
              resolve();
            } catch (err) {
              reject(err);
            }
          });
        });

        if (!newId) {
          throw new Error("Failed to create conversation session.");
        }
        
        activeId = newId;
        setConversationId(activeId);
      }

      // Step 2: Request streaming translation from the edge API route
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rawText: trimmedText,
          toneSetting,
          conversationId: activeId,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || "Error communicating with translation engine.");
      }

      // Step 3: Parse plain text stream reader
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) {
        throw new Error("Unable to read streaming text body.");
      }

      let completedText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        completedText += chunk;
        setStreamedOutput(completedText);
      }

      const finalPoliteText = completedText.trim();

      // Step 4: Add completed message locally to state
      const newMessage: Message = {
        id: Math.random().toString(),
        raw_text: trimmedText,
        polite_text: finalPoliteText,
        tone_setting: toneSetting,
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, newMessage]);
      setRawText("");
      setStreamedOutput("");
      setIsStreaming(false);

      // Step 5: Refresh server components or redirect to load the true DB state
      if (!initialConversationId) {
        // First message of a new conversation: route to the chat page
        router.push(`/dashboard/c/${activeId}`);
      } else {
        // Subsequent message: refresh server data to sync sidebar and page history
        router.refresh();
      }
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : String(err);
      setError(message || "An unexpected error occurred during translation.");
      setIsStreaming(false);
      setStreamedOutput("");
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between min-h-screen relative">
      
      {/* Top Tone Workspace Bar */}
      <div className="sticky top-0 z-20 w-full bg-zinc-950/80 backdrop-blur-md border-b border-zinc-900/60 py-3.5 px-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Workspace Engine Active
          </span>
        </div>
        
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-zinc-400">Select Tone:</span>
          <div className="relative">
            <select
              disabled={isStreaming || isPending}
              value={toneSetting}
              onChange={(e) => setToneSetting(e.target.value)}
              className="appearance-none bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 text-zinc-200 text-xs font-semibold py-2 pl-4 pr-10 rounded-xl transition-all cursor-pointer focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500 min-w-[140px]"
            >
              {TONE_PRESETS.map((preset) => (
                <option key={preset.value} value={preset.value}>
                  {preset.label}
                </option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Log Panel */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-8 pb-32">
        {messages.length === 0 && !isStreaming ? (
          /* Empty Workspace Welcome Screen */
          <div className="flex flex-col items-center justify-center text-center py-20">
            <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-violet-400 shadow-md shadow-violet-500/5 mb-4 animate-bounce">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-zinc-100">Transform Your Message</h2>
            <p className="text-zinc-400 text-sm max-w-md mt-2 leading-relaxed">
              Enter your raw thoughts, choose a style or tone from the dropdown, and instantly rewrite it with the power of advanced AI.
            </p>
          </div>
        ) : (
          /* Conversation Messages Thread */
          <div className="space-y-8">
            {messages.map((msg) => (
              <div key={msg.id} className="space-y-3 group/item">
                
                {/* Raw Input (From User) */}
                <div className="flex items-start justify-between gap-4 bg-zinc-900/40 border border-zinc-900 p-4 rounded-2xl">
                  <div className="space-y-1">
                    <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider block">
                      Raw Input
                    </span>
                    <p className="text-zinc-400 text-sm leading-relaxed font-mono whitespace-pre-wrap">
                      {msg.raw_text}
                    </p>
                  </div>
                  <button
                    onClick={() => handleRegenerate(msg)}
                    className="p-2 bg-zinc-950 border border-zinc-800/80 hover:bg-zinc-900 text-zinc-400 hover:text-white rounded-xl transition-all opacity-0 group-hover/item:opacity-100"
                    title="Load back to input"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                {/* Polished Output (From AI) */}
                <div className="bg-linear-to-tr from-violet-950/10 to-indigo-950/10 border border-violet-900/30 p-5 rounded-2xl shadow-inner relative space-y-4">
                  <div className="flex items-center justify-between border-b border-violet-950/40 pb-2.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-violet-600/15 border border-violet-850 text-violet-300 text-[10px] font-semibold uppercase tracking-wider">
                      {getToneLabel(msg.tone_setting)}
                    </span>
                    <span className="text-[10px] text-zinc-500">
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p className="text-zinc-100 text-sm leading-relaxed whitespace-pre-wrap">
                    {msg.polite_text}
                  </p>

                  <div className="flex justify-end pt-1">
                    <button
                      onClick={() => handleCopy(msg.polite_text, msg.id)}
                      className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

        {/* Loading / Skeletal Stream Workspace */}
        {isStreaming && (
          <div className="space-y-3 animate-pulse">
            <div className="bg-zinc-900/20 border border-zinc-900/60 p-4 rounded-2xl">
              <span className="text-[10px] font-semibold text-zinc-600 uppercase tracking-wider block mb-1">
                Raw Input
              </span>
              <p className="text-zinc-500 text-sm font-mono whitespace-pre-wrap">
                {rawText}
              </p>
            </div>

            <div className="bg-zinc-900/30 border border-zinc-800/60 p-5 rounded-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-800/40 pb-2.5">
                <span className="px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-500 text-[10px] font-semibold uppercase tracking-wider">
                  {getToneLabel(toneSetting)}
                </span>
                <span className="text-xs text-zinc-600 flex items-center gap-1.5">
                  <Loader2 className="w-3 h-3 animate-spin text-violet-500" />
                  Streaming...
                </span>
              </div>

              {streamedOutput ? (
                <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
                  {streamedOutput}
                </p>
              ) : (
                <div className="space-y-2">
                  <div className="h-4 bg-zinc-800/50 rounded w-5/6" />
                  <div className="h-4 bg-zinc-800/50 rounded w-4/6" />
                </div>
              )}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Floating Interactive Input Box (Stays anchored at bottom) */}
      <div className="sticky bottom-0 left-0 w-full bg-linear-to-t from-zinc-950 via-zinc-950 to-transparent pt-12 pb-6 px-4">
        <div className="max-w-4xl w-full mx-auto bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-2xl p-4 shadow-2xl relative">
          
          {error && (
            <div className="mb-3 p-3 bg-red-950/40 border border-red-800/30 text-red-400 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleTranslate} className="space-y-3">
            <textarea
              required
              disabled={isStreaming || isPending}
              placeholder="Type your raw, direct, or emotional message here..."
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              onKeyDown={(e) => {
                // Submit on Ctrl+Enter or Cmd+Enter
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  handleTranslate(e);
                }
              }}
              className="w-full min-h-[90px] max-h-[220px] bg-zinc-950/80 border border-zinc-800 focus:border-violet-500 rounded-xl p-3.5 text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all font-sans text-sm resize-y disabled:opacity-50"
            />

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
              
              {/* Active Tone Indicator */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                  Active Voice:
                </span>
                <span className="px-3 py-1 bg-violet-950/40 border border-violet-800/60 text-violet-300 text-xs font-bold rounded-lg uppercase tracking-wider">
                  {getToneLabel(toneSetting)}
                </span>
              </div>

              {/* Submit Trigger */}
              <button
                type="submit"
                disabled={isStreaming || isPending || !rawText.trim()}
                className="h-10 px-5 bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium rounded-xl shadow-lg shadow-violet-600/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:pointer-events-none"
              >
                {isStreaming || isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Translate</span>
                  </>
                )}
              </button>

            </div>
          </form>

        </div>
      </div>

    </div>
  );
}
