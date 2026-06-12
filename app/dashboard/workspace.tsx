"use client";

import React, { useState, useTransition, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { initiateConversation } from "./actions";
import {
  Copy,
  Check,
  RotateCcw,
  AlertCircle,
  Loader2,
  Mic,
  Volume2,
  Code,
  TrendingUp,
  Paintbrush,
  PenLine,
  GraduationCap,
  ArrowUp,
  CircleHelp,
  Plus as PlusIcon,
} from "lucide-react";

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
  userName?: string;
  subscriptionTier?: string;
}

const TONE_PRESETS = [
  {
    group: "Polite",
    options: [
      { value: "polite_positive", label: "Positive Politeness" },
      { value: "polite_negative", label: "Negative Politeness" },
      { value: "polite_off_record", label: "Off-Record Politeness" },
      { value: "polite_diplomatic", label: "Diplomatic Buffering" },
      { value: "polite_deference", label: "Respectful Deference" },
    ],
  },
  {
    group: "Flirty",
    options: [
      { value: "flirty_banter", label: "Playful Banter" },
      { value: "flirty_tease", label: "Subtle Teasing" },
      { value: "flirty_bold", label: "Bold Confidence" },
      { value: "flirty_charm", label: "Warm Charm" },
      { value: "flirty_innuendo", label: "Witty Innuendo" },
    ],
  },
  {
    group: "Cool",
    options: [
      { value: "cool_casual", label: "Effortlessly Casual" },
      { value: "cool_detached", label: "Detached Calm" },
      { value: "cool_modern", label: "Modern Vibe" },
      { value: "cool_understated", label: "Relaxed Understated" },
      { value: "cool_sleek", label: "Sleek Confident" },
    ],
  },
  {
    group: "Romantic",
    options: [
      { value: "romantic_vulnerable", label: "Deep Vulnerability" },
      { value: "romantic_warmth", label: "Affectionate Warmth" },
      { value: "romantic_devotion", label: "Passionate Devotion" },
      { value: "romantic_poetic", label: "Poetic Softness" },
      { value: "romantic_intimacy", label: "Sweet Intimacy" },
    ],
  },
  {
    group: "Angry",
    options: [
      { value: "angry_urgent", label: "Urgent Dissatisfaction" },
      { value: "angry_boundary", label: "Firm Boundary" },
      { value: "angry_disappointed", label: "Disappointed Assertive" },
      { value: "angry_cold", label: "Cold Frustration" },
      { value: "angry_warning", label: "Stern Warning" },
    ],
  },
  {
    group: "Rude",
    options: [
      { value: "rude_honest", label: "Brutally Honest" },
      { value: "rude_blunt", label: "Completely Blunt" },
      { value: "rude_no_filter", label: "No Filter" },
      { value: "rude_sarcasm", label: "Dry Sarcasm" },
      { value: "rude_dismissal", label: "Curt Dismissal" },
    ],
  },
];

const SUGGESTIONS = [
  {
    label: "Code",
    icon: Code,
    prompt: "Write a clean Javascript function to parse CSV files...",
  },
  {
    label: "Strategize",
    icon: TrendingUp,
    prompt: "Outline a pre-launch distribution roadmap for an AI SaaS...",
  },
  {
    label: "Create",
    icon: Paintbrush,
    prompt:
      "Brainstorm 5 high-potential business ideas combining AI and music...",
  },
  {
    label: "Write",
    icon: PenLine,
    prompt:
      "Draft a warm, polite email thanking my team for their hard work...",
  },
  {
    label: "Learn",
    icon: GraduationCap,
    prompt:
      "Explain the core difference between deep learning and machine learning...",
  },
];

const EMPTY_MESSAGES: Message[] = [];

export default function Workspace({
  initialConversationId,
  initialMessages = EMPTY_MESSAGES,
  userName = "Alap",
  subscriptionTier = "free",
}: WorkspaceProps) {
  const router = useRouter();
  const [conversationId, setConversationId] = useState<string | undefined>(
    initialConversationId,
  );
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [rawText, setRawText] = useState("");
  const [parentTone, setParentTone] = useState("Polite");
  const [toneSetting, setToneSetting] = useState(TONE_PRESETS[0].options[0].value);

  const handleParentToneChange = (newParent: string) => {
    setParentTone(newParent);
    const group = TONE_PRESETS.find((g) => g.group === newParent);
    if (group && group.options.length > 0) {
      setToneSetting(group.options[0].value);
    }
  };
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedOutput, setStreamedOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [isPending, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);

  const [prevInitialMessages, setPrevInitialMessages] =
    useState(initialMessages);
  const [prevInitialConversationId, setPrevInitialConversationId] = useState(
    initialConversationId,
  );

  if (
    initialMessages !== prevInitialMessages ||
    initialConversationId !== prevInitialConversationId
  ) {
    setPrevInitialMessages(initialMessages);
    setPrevInitialConversationId(initialConversationId);
    setMessages(initialMessages);
    setConversationId(initialConversationId);
  }

  // Scroll to bottom on new messages or active stream updates
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamedOutput, isStreaming]);

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return "Good morning";
    if (hours < 17) return "Good afternoon";
    return "Good evening";
  };

  const getToneLabel = (val: string) => {
    for (const group of TONE_PRESETS) {
      const option = group.options.find((o) => o.value === val.toLowerCase());
      if (option) return option.label;
    }
    return val;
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
      "Executive Direct": "polite_positive",
      "Passive-Aggressive Clean": "rude_blunt",
      "Client-Facing Shield": "polite_diplomatic",
      "polite": "polite_positive",
      "flirty": "flirty_banter",
      "cool": "cool_casual",
      "romantic": "romantic_vulnerable",
      "angry": "angry_urgent",
      "rude": "rude_honest",
    };
    const tone = msg.tone_setting;
    const mappedTone = legacyMap[tone] || tone.toLowerCase();

    // Find parent group of mappedTone
    const parentGroup = TONE_PRESETS.find((g) =>
      g.options.some((o) => o.value === mappedTone)
    );
    if (parentGroup) {
      setParentTone(parentGroup.group);
    }
    setToneSetting(mappedTone);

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
        throw new Error(
          errText || "Error communicating with translation engine.",
        );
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

  const hasMessages = messages.length > 0 || isStreaming;

  return (
    <div className="flex-1 flex flex-col justify-between min-h-screen relative bg-[#fcfcfb]">
      {/* Top Navigation Row */}
      <div className="w-full bg-[#fcfcfb]/80 backdrop-blur-md sticky top-0 z-20 border-b border-zinc-200/50 py-3.5 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/pricing"
            className="inline-flex items-center px-3 py-1 bg-zinc-100 hover:bg-zinc-200/55 border border-zinc-200/80 rounded-full text-xs text-zinc-500 font-medium transition-colors shadow-2xs"
          >
            {subscriptionTier === "silver" && "Silver plan"}
            {subscriptionTier === "gold" && "Gold plan"}
            {subscriptionTier !== "silver" && subscriptionTier !== "gold" && "Free plan · Upgrade"}
          </Link>

          {/* Top Parent Tone Selection Dropdown */}
          <div className="flex items-center gap-2 border-l border-zinc-200 pl-3">
            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
              Primary Tone:
            </span>
            <div className="relative">
              <select
                value={parentTone}
                onChange={(e) => handleParentToneChange(e.target.value)}
                className="appearance-none bg-zinc-100 hover:bg-zinc-200/80 text-zinc-700 font-bold text-xs py-1.5 pl-3 pr-8 rounded-full transition-all cursor-pointer focus:outline-none focus:ring-0 border border-transparent"
              >
                {TONE_PRESETS.map((group) => (
                  <option key={group.group} value={group.group}>
                    {group.group}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-zinc-450">
                <svg className="fill-current h-3.5 w-3.5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            className="text-zinc-400 hover:text-zinc-600 transition-colors p-1"
            title="Help"
          >
            <CircleHelp className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col justify-center">
        {!hasMessages ? (
          /* Empty Workspace Welcome Screen (Claude Style) */
          <div className="max-w-2xl w-full mx-auto px-6 py-12 flex flex-col items-center justify-center">
            {/* Greeting */}
            <div className="flex items-center gap-3 mb-6">
              <svg
                className="w-7 h-7 text-[#d97706] shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <line x1="12" y1="2" x2="12" y2="22" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                <line x1="4.93" y1="19.07" x2="19.07" y2="4.93" />
              </svg>
              <h1
                className="font-serif text-3xl sm:text-4xl text-[#191919] font-medium tracking-tight"
                suppressHydrationWarning
              >
                {getGreeting()}, {userName}
              </h1>
            </div>

            {/* Input Card */}
            <div className="w-full bg-white border border-zinc-200/90 shadow-xs hover:border-zinc-300 rounded-2xl p-4 transition-all">
              <form onSubmit={handleTranslate} className="space-y-3">
                <textarea
                  required
                  disabled={isStreaming || isPending}
                  placeholder="Paste something you're working on"
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleTranslate(e);
                    }
                  }}
                  className="w-full min-h-[90px] max-h-[220px] border-0 focus:outline-none focus:ring-0 text-sm text-zinc-800 placeholder-zinc-400 bg-transparent resize-none leading-relaxed"
                />

                <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
                  {/* Left: Attachment Plus Button */}
                  <button
                    type="button"
                    disabled={isStreaming || isPending}
                    className="w-8 h-8 rounded-full border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-zinc-650 hover:bg-zinc-50 transition-all cursor-pointer shadow-2xs"
                  >
                    <PlusIcon className="w-4 h-4 text-zinc-500" />
                  </button>

                  {/* Right: Controls & Send */}
                  <div className="flex items-center gap-3">
                    {/* Tone Selector Dropdown */}
                    <div className="relative">
                      <select
                        disabled={isStreaming || isPending}
                        value={toneSetting}
                        onChange={(e) => setToneSetting(e.target.value)}
                        className="appearance-none bg-zinc-100 hover:bg-zinc-200/80 text-zinc-655 font-semibold text-[11px] py-1.5 pl-3 pr-8 rounded-full transition-all cursor-pointer focus:outline-none focus:ring-0 border border-transparent"
                      >
                        {TONE_PRESETS.find((g) => g.group === parentTone)?.options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-zinc-450">
                        <svg
                          className="fill-current h-3.5 w-3.5"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                        </svg>
                      </div>
                    </div>

                    {/* Audio Icons */}
                    <button
                      type="button"
                      className="p-1.5 text-zinc-400 hover:text-zinc-650 hover:bg-zinc-50 rounded-lg transition-all"
                      title="Speech to text"
                    >
                      <Mic className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      className="p-1.5 text-zinc-400 hover:text-zinc-650 hover:bg-zinc-50 rounded-lg transition-all"
                      title="Voice output"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>

                    {/* Submit Send Button */}
                    <button
                      type="submit"
                      disabled={isStreaming || isPending || !rawText.trim()}
                      className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white flex items-center justify-center transition-all disabled:opacity-35 disabled:hover:bg-zinc-900 cursor-pointer shadow-sm shadow-zinc-800/10"
                      title="Translate"
                    >
                      {isStreaming || isPending ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ArrowUp className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Suggestion Quick Actions */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-5">
              {SUGGESTIONS.map((item) => {
                const IconComponent = item.icon;
                return (
                  <button
                    key={item.label}
                    onClick={() => setRawText(item.prompt)}
                    className="px-3.5 py-1.5 bg-white hover:bg-zinc-50 border border-zinc-200 rounded-xl text-xs text-zinc-600 flex items-center gap-1.5 transition-all shadow-2xs font-medium cursor-pointer"
                  >
                    <IconComponent className="w-3.5 h-3.5 text-zinc-400" />
                    {item.label}
                  </button>
                );
              })}
            </div>

            {error && (
              <div className="mt-4 w-full p-3 bg-red-50 border border-red-200 text-red-650 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>
        ) : (
          /* Conversation Messages Thread */
          <div className="flex-1 max-w-3xl w-full mx-auto px-6 py-8 space-y-8 pb-32">
            <div className="space-y-8">
              {messages.map((msg) => (
                <div key={msg.id} className="space-y-3 group/item">
                  {/* Raw Input (From User) */}
                  <div className="flex items-start justify-between gap-4 bg-zinc-100/50 border border-zinc-200/60 p-4 rounded-2xl max-w-2xl ml-auto">
                    <div className="space-y-1">
                      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">
                        Raw Input
                      </span>
                      <p className="text-zinc-750 text-sm leading-relaxed font-heading whitespace-pre-wrap">
                        {msg.raw_text}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRegenerate(msg)}
                      className="p-1.5 bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-400 hover:text-zinc-700 rounded-lg transition-all opacity-0 group-hover/item:opacity-100 shadow-2xs shrink-0"
                      title="Load back to input"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Polished Output (From AI) */}
                  <div className="bg-white border border-zinc-200/80 p-5 rounded-2xl shadow-xs max-w-2xl mr-auto space-y-4 relative">
                    <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-zinc-50 border border-zinc-200 text-zinc-650 text-[10px] font-semibold uppercase tracking-wider">
                        {getToneLabel(msg.tone_setting)}
                      </span>
                      <span
                        className="text-[10px] text-zinc-450"
                        suppressHydrationWarning
                      >
                        {new Date(msg.created_at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <p className="text-zinc-850 text-sm leading-relaxed whitespace-pre-wrap">
                      {msg.polite_text}
                    </p>

                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => handleCopy(msg.polite_text, msg.id)}
                        className="px-3.5 py-1.5 bg-white hover:bg-zinc-50 border border-zinc-250 text-zinc-600 hover:text-zinc-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-2xs"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-zinc-400" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Loading / Skeletal Stream Workspace */}
            {isStreaming && (
              <div className="space-y-3 animate-pulse">
                <div className="bg-zinc-100/50 border border-zinc-200/60 p-4 rounded-2xl max-w-2xl ml-auto">
                  <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1">
                    Raw Input
                  </span>
                  <p className="text-zinc-550 text-sm font-heading whitespace-pre-wrap">
                    {rawText}
                  </p>
                </div>

                <div className="bg-white border border-zinc-200/60 p-5 rounded-2xl max-w-2xl mr-auto space-y-4 shadow-2xs">
                  <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-zinc-50 border border-zinc-200 text-zinc-400 text-[10px] font-semibold uppercase tracking-wider">
                      {getToneLabel(toneSetting)}
                    </span>
                    <span className="text-xs text-zinc-450 flex items-center gap-1.5">
                      <Loader2 className="w-3 h-3 animate-spin text-zinc-600" />
                      Streaming...
                    </span>
                  </div>

                  {streamedOutput ? (
                    <p className="text-zinc-750 text-sm leading-relaxed whitespace-pre-wrap">
                      {streamedOutput}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <div className="h-4 bg-zinc-100 rounded w-5/6" />
                      <div className="h-4 bg-zinc-100 rounded w-4/6" />
                    </div>
                  )}
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-650 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Floating Interactive Input Box (Only when message logs are present) */}
      {hasMessages && (
        <div className="sticky bottom-0 left-0 w-full bg-linear-to-t from-[#fcfcfb] via-[#fcfcfb] to-transparent pt-12 pb-6 px-4">
          <div className="max-w-2xl w-full mx-auto bg-white border border-zinc-200/90 shadow-lg rounded-2xl p-4 transition-all">
            <form onSubmit={handleTranslate} className="space-y-3">
              <textarea
                required
                disabled={isStreaming || isPending}
                placeholder="Paste something you're working on"
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleTranslate(e);
                  }
                }}
                className="w-full min-h-[70px] max-h-[160px] border-0 focus:outline-none focus:ring-0 text-sm text-zinc-800 placeholder-zinc-400 bg-transparent resize-none leading-relaxed"
              />

              <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
                {/* Left: Active Voice Badge */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Active Voice:
                  </span>
                  <span className="px-2.5 py-0.5 bg-zinc-50 border border-zinc-200 text-zinc-650 text-xs font-bold rounded-lg uppercase tracking-wider shadow-2xs">
                    {getToneLabel(toneSetting)}
                  </span>
                </div>

                {/* Right: Controls & Send */}
                <div className="flex items-center gap-3">
                  {/* Tone Selector Dropdown */}
                  <div className="relative">
                    <select
                      disabled={isStreaming || isPending}
                      value={toneSetting}
                      onChange={(e) => setToneSetting(e.target.value)}
                      className="appearance-none bg-zinc-100 hover:bg-zinc-200/80 text-zinc-655 font-semibold text-[11px] py-1.5 pl-3 pr-8 rounded-full transition-all cursor-pointer focus:outline-none focus:ring-0 border border-transparent"
                    >
                      {TONE_PRESETS.find((g) => g.group === parentTone)?.options.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-zinc-450">
                      <svg
                        className="fill-current h-3.5 w-3.5"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                      </svg>
                    </div>
                  </div>

                  {/* Audio Icons */}
                  <button
                    type="button"
                    className="p-1.5 text-zinc-400 hover:text-zinc-650 hover:bg-zinc-50 rounded-lg transition-all"
                    title="Speech to text"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    className="p-1.5 text-zinc-400 hover:text-zinc-655 hover:bg-zinc-50 rounded-lg transition-all"
                    title="Voice output"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>

                  {/* Submit Send Button */}
                  <button
                    type="submit"
                    disabled={isStreaming || isPending || !rawText.trim()}
                    className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 text-white flex items-center justify-center transition-all disabled:opacity-35 disabled:hover:bg-zinc-900 cursor-pointer shadow-sm shadow-zinc-800/10"
                    title="Translate"
                  >
                    {isStreaming || isPending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ArrowUp className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
