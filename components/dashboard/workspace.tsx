"use client";

import React, { useState, useTransition, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { initiateConversation } from "@/app/dashboard/actions";
import {
  Copy,
  Check,
  RotateCcw,
  AlertCircle,
  Loader2,
  Mic,
  Volume2,
  ArrowUp,
  Plus as PlusIcon,
  Heart,
  Save,
  Share2,
  BookA,
  Sparkles,
  Blocks,
} from "lucide-react";
import OnboardingWelcome from "./onboarding";
import DictionaryTab from "./dictionary-tab";
import TemplatesTab from "./templates-tab";
import { trackEventClient } from "@/lib/analytics/client";
import UpgradeModal, { type UpgradeModalContext } from "./upgrade-modal";
import { type TierName } from "@/lib/config/tier-limits";
import { TONE_PRESETS } from "@/lib/config/tones";
import { useToast } from "./toast";
import { type StreakData } from "./streak-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  raw_text: string;
  polite_text: string;
  tone_setting: string;
  created_at: string;
  parent_message_id?: string | null;
  variation_index?: number | null;
}

interface WorkspaceProps {
  initialConversationId?: string;
  initialMessages?: Message[];
  userName?: string;
  subscriptionTier?: string;
  dailyUsed: number;
  dailyLimit: number;
  maxChars: number;
  streakData: StreakData | null;
}

const SUGGESTIONS = [
  {
    prompt:
      "I don't care if it's Sunday. Get online right now and fix this, or don't bother coming in tomorrow.",
  },
  {
    prompt:
      "Per my last email, which you apparently chose to ignore, I am asking yet again for the status update.",
  },
  {
    prompt:
      "I'm not coming to your party. Your events are always incredibly boring and a total waste of my time.",
  },
];

const EMPTY_MESSAGES: Message[] = [];

function Confetti() {
  const [particles, setParticles] = useState<
    {
      id: number;
      x: number;
      y: number;
      color: string;
      size: number;
      delay: number;
      duration: number;
    }[]
  >([]);

  useEffect(() => {
    const colors = ["#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899"];
    const newParticles = Array.from({ length: 80 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 20 - 10,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 8 + 4,
      delay: Math.random() * 1,
      duration: Math.random() * 2 + 2,
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-9999 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full animate-confetti-fall"
          style={{
            left: `${p.x}%`,
            top: `-10px`,
            backgroundColor: p.color,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            animationIterationCount: 1,
            animationFillMode: "forwards",
          }}
        />
      ))}
      <style>{`
        @keyframes confetti-fall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(105vh) rotate(720deg);
            opacity: 0;
          }
        }
        .animate-confetti-fall {
          animation-name: confetti-fall;
          animation-timing-function: cubic-bezier(0.25, 0.46, 0.45, 0.94);
        }
      `}</style>
    </div>
  );
}

let idCounter = 0;
function generateUniqueId() {
  idCounter++;
  return `temp-${Date.now()}-${idCounter}`;
}

export default function Workspace({
  initialConversationId,
  initialMessages = EMPTY_MESSAGES,
  userName = "Alap",
  subscriptionTier = "free",
  dailyUsed,
  dailyLimit,
  maxChars,
}: WorkspaceProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [conversationId, setConversationId] = useState<string | undefined>(
    initialConversationId,
  );
  const [workspaceTab, setWorkspaceTab] = useState<
    "translate" | "dictionary" | "templates"
  >("translate");
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [rawText, setRawText] = useState("");
  const [parentTone, setParentTone] = useState("Professional");
  const [toneSetting, setToneSetting] = useState(
    TONE_PRESETS.find((g) => g.group === "Professional")?.options[0].value ?? TONE_PRESETS[0].options[0].value,
  );

  // Limits and modal states
  const [currentDailyUsed, setCurrentDailyUsed] = useState(dailyUsed);
  const [currentDailyLimit, setCurrentDailyLimit] = useState(dailyLimit);
  const [currentMaxChars, setCurrentMaxChars] = useState(maxChars);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [upgradeContext, setUpgradeContext] =
    useState<UpgradeModalContext | null>(null);

  // Quick-Add tooltip selection states
  const [selectedText, setSelectedText] = useState("");
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(
    null,
  );

  // Favorites & Templates state
  const [favoritedMessageIds, setFavoritedMessageIds] = useState<Set<string>>(
    new Set(),
  );
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [templateIcon, setTemplateIcon] = useState("📝");
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [onboardingSeen, setOnboardingSeen] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const seen = localStorage.getItem("mms_onboarding_seen");
      setOnboardingSeen(seen === "true");
    }

    const handleOnboardingDismissed = () => {
      setOnboardingSeen(true);
    };

    const handlePushToast = (e: Event) => {
      const customEvent = e as CustomEvent<{
        message: string;
        type: "success" | "info";
      }>;
      if (customEvent.detail) {
        showToast(customEvent.detail.message, customEvent.detail.type);
      }
    };

    window.addEventListener("onboarding-dismissed", handleOnboardingDismissed);
    window.addEventListener("push-toast", handlePushToast);

    return () => {
      window.removeEventListener(
        "onboarding-dismissed",
        handleOnboardingDismissed,
      );
      window.removeEventListener("push-toast", handlePushToast);
    };
  }, [showToast]);

  // Phase 3 Growth States
  const [activeShares, setActiveShares] = useState<Record<string, string>>({}); // msg.id -> share_slug
  const [chosenVariations, setChosenVariations] = useState<
    Record<string, string>
  >(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("mms_chosen_variations");
        return saved ? JSON.parse(saved) : {};
      } catch {
        return {};
      }
    }
    return {};
  });
  const [viewedVariations, setViewedVariations] = useState<
    Record<string, string>
  >({});
  const [isGeneratingMoreForId, setIsGeneratingMoreForId] = useState<
    string | null
  >(null);
  const [generatingMoreStream, setGeneratingMoreStream] = useState("");

  // Sync state with props when page loads or updates
  useEffect(() => {
    setCurrentDailyUsed(dailyUsed);
    setCurrentDailyLimit(dailyLimit);
    setCurrentMaxChars(maxChars);
  }, [dailyUsed, dailyLimit, maxChars]);

  // Draft auto-save: restore on mount (only for new translation pages)
  const draftRestoredRef = useRef(false);
  useEffect(() => {
    if (draftRestoredRef.current || initialConversationId) return;
    draftRestoredRef.current = true;

    try {
      const saved = localStorage.getItem("mms_draft");
      if (saved) {
        const draft = JSON.parse(saved);
        if (draft.rawText?.trim()) {
          setRawText(draft.rawText);
          if (draft.toneSetting) setToneSetting(draft.toneSetting);
          if (draft.parentTone) setParentTone(draft.parentTone);
          // Slight delay so the toast system is ready
          setTimeout(() => {
            showToast("Draft restored from your last session ✏️", "info", 3000);
          }, 500);
        }
      }
    } catch {
      // Ignore parse errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Draft auto-save: debounced save to localStorage
  useEffect(() => {
    // Only save drafts on the new translation page (no conversation ID yet)
    if (initialConversationId) return;

    const timer = setTimeout(() => {
      if (rawText.trim()) {
        try {
          localStorage.setItem(
            "mms_draft",
            JSON.stringify({ rawText, toneSetting, parentTone }),
          );
        } catch {
          // Storage full or unavailable
        }
      } else {
        localStorage.removeItem("mms_draft");
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [rawText, toneSetting, parentTone, initialConversationId]);

  // Analytics tracking for Upgrade Modal
  useEffect(() => {
    if (isUpgradeOpen) {
      trackEventClient("upgrade.modal_shown", {
        reason: upgradeContext?.error || "direct_click",
        limit: upgradeContext?.limit,
        used: upgradeContext?.used,
        tier: upgradeContext?.tier,
      });
    } else if (!isUpgradeOpen && upgradeContext !== null) {
      trackEventClient("upgrade.modal_dismissed", {
        reason: upgradeContext?.error || "direct_click",
      });
    }
  }, [isUpgradeOpen, upgradeContext]);

  // Analytics tracking for Tone Selection
  const initialToneRender = useRef(true);
  useEffect(() => {
    if (initialToneRender.current) {
      initialToneRender.current = false;
      return;
    }
    trackEventClient("tone.selected", { tone: toneSetting });
  }, [toneSetting]);

  // Load favorites, shares and register custom window events
  useEffect(() => {
    async function loadFavs() {
      try {
        const res = await fetch("/api/favorites");
        if (res.ok) {
          const data = await res.json();
          const ids = data
            .filter((f: { messages?: unknown }) => f.messages)
            .map((f: { message_id: string }) => f.message_id);
          setFavoritedMessageIds(new Set(ids));
        }
      } catch (err) {
        console.error("Failed to load favorites on mount:", err);
      }
    }

    async function loadShares() {
      try {
        const res = await fetch("/api/share");
        if (res.ok) {
          const data = await res.json();
          const shares: Record<string, string> = {};
          data.forEach((s: { message_id: string; share_slug: string }) => {
            shares[s.message_id] = s.share_slug;
          });
          setActiveShares(shares);
        }
      } catch (err) {
        console.error("Failed to load shares on mount:", err);
      }
    }

    loadFavs();
    loadShares();

    // Event listeners
    const handleFavsRefresh = () => {
      loadFavs();
    };

    const handleLoadTemplate = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        setRawText(customEvent.detail.inputText);
        setToneSetting(customEvent.detail.toneSetting);
        setParentTone(customEvent.detail.parentTone);
      }
    };

    const handleOpenUpgradeModal = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail) {
        setUpgradeContext(customEvent.detail);
        setIsUpgradeOpen(true);
      }
    };

    const handleTabChange = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail === "dictionary") {
        setWorkspaceTab("dictionary");
      } else if (customEvent.detail === "templates") {
        setWorkspaceTab("templates");
      } else if (customEvent.detail === "translate") {
        setWorkspaceTab("translate");
      }
    };

    window.addEventListener("refresh-favorites", handleFavsRefresh);
    window.addEventListener("load-template", handleLoadTemplate);
    window.addEventListener("open-upgrade-modal", handleOpenUpgradeModal);
    window.addEventListener("change-sidebar-tab", handleTabChange);

    return () => {
      window.removeEventListener("refresh-favorites", handleFavsRefresh);
      window.removeEventListener("load-template", handleLoadTemplate);
      window.removeEventListener("open-upgrade-modal", handleOpenUpgradeModal);
      window.removeEventListener("change-sidebar-tab", handleTabChange);
    };
  }, []);

  // Listen for selection changes inside textareas for quick-add-to-dictionary tooltip
  useEffect(() => {
    const handleSelection = () => {
      if (typeof window === "undefined") return;
      const activeEl = document.activeElement;

      if (activeEl && activeEl.tagName === "TEXTAREA") {
        const textarea = activeEl as HTMLTextAreaElement;
        const text = textarea.value
          .substring(textarea.selectionStart, textarea.selectionEnd)
          .trim();

        if (text && text.length > 0 && text.length <= 60) {
          setSelectedText(text);
          const rect = textarea.getBoundingClientRect();
          setTooltipPos({
            x: rect.left + rect.width / 2,
            y: rect.top - 46, // 46px above the textarea element
          });
          return;
        }
      }
      setSelectedText("");
      setTooltipPos(null);
    };

    document.addEventListener("selectionchange", handleSelection);
    return () => {
      document.removeEventListener("selectionchange", handleSelection);
    };
  }, []);

  const handleQuickAddToDictionary = () => {
    // 1. Switch workspace tab to dictionary
    setWorkspaceTab("dictionary");

    // 2. Dispatch quick-add event to pre-populate word and open add form (delayed slightly to allow mount)
    setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("quick-add-dictionary", {
          detail: { word: selectedText },
        }),
      );
    }, 50);

    // 3. Clear local selection state
    setSelectedText("");
    setTooltipPos(null);
  };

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
    const tone = msg.tone_setting.toLowerCase();

    // Find parent group of tone
    const parentGroup = TONE_PRESETS.find((g) =>
      g.options.some((o) => o.value === tone),
    );
    if (parentGroup) {
      setParentTone(parentGroup.group);
    }
    setToneSetting(tone);

    // Smooth scroll to the input area
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  const handleToggleFavorite = async (messageId: string, isFav: boolean) => {
    try {
      if (isFav) {
        const res = await fetch("/api/favorites", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messageId }),
        });

        if (res.ok) {
          setFavoritedMessageIds((prev) => {
            const next = new Set(prev);
            next.delete(messageId);
            return next;
          });
          showToast("Removed from favorites", "info");
          window.dispatchEvent(new CustomEvent("refresh-favorites"));
        } else {
          throw new Error("Failed to unfavorite");
        }
      } else {
        const res = await fetch("/api/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messageId }),
        });

        if (res.ok) {
          setFavoritedMessageIds((prev) => {
            const next = new Set(prev);
            next.add(messageId);
            return next;
          });
          showToast("Saved to favorites ❤️", "success");
          window.dispatchEvent(new CustomEvent("refresh-favorites"));
        } else {
          throw new Error("Failed to favorite");
        }
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to update favorite.", "error");
    }
  };

  const handlePickVariation = (parentId: string, variationId: string) => {
    setChosenVariations((prev) => {
      const next = { ...prev, [parentId]: variationId };
      if (typeof window !== "undefined") {
        localStorage.setItem("mms_chosen_variations", JSON.stringify(next));
      }
      return next;
    });
    showToast("Variation selected! ✓", "success");
  };

  const handleToggleShare = async (messageId: string) => {
    const existingSlug = activeShares[messageId];
    if (existingSlug) {
      // Unshare
      try {
        const res = await fetch("/api/share", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messageId }),
        });

        if (res.ok) {
          setActiveShares((prev) => {
            const next = { ...prev };
            delete next[messageId];
            return next;
          });
          showToast("Link deactivated. Output is now private.", "info");
        } else {
          throw new Error("Failed to unshare");
        }
      } catch (err) {
        console.error(err);
        showToast("Failed to deactivate share link.", "error");
      }
    } else {
      // Share
      try {
        const res = await fetch("/api/share", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messageId }),
        });

        if (res.ok) {
          const data = await res.json();
          setActiveShares((prev) => ({
            ...prev,
            [messageId]: data.slug,
          }));

          const fullUrl = `${window.location.origin}/s/${data.slug}`;
          await navigator.clipboard.writeText(fullUrl);
          showToast(`Share link copied to clipboard! 🔗`, "success");
        } else {
          throw new Error("Failed to share");
        }
      } catch (err) {
        console.error(err);
        showToast("Failed to create share link.", "error");
      }
    }
  };

  const handleGenerateMore = async (parent: Message, variations: Message[]) => {
    if (isStreaming || isGeneratingMoreForId) return;

    setIsGeneratingMoreForId(parent.id);
    setGeneratingMoreStream("");

    try {
      const nextIndex = variations.length;
      const response = await fetch(`/api/translate?variation=true`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawText: parent.raw_text,
          toneSetting: parent.tone_setting,
          conversationId,
          parentMessageId: parent.id,
          variationIndex: nextIndex,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate additional variation");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) throw new Error("No reader");

      let completedText = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        completedText += chunk;
        setGeneratingMoreStream(completedText);
      }

      const finalPoliteText = completedText.trim();

      const newVarMessage: Message = {
        id: generateUniqueId(),
        raw_text: parent.raw_text,
        polite_text: finalPoliteText,
        tone_setting: parent.tone_setting,
        created_at: new Date().toISOString(),
        parent_message_id: parent.id,
        variation_index: nextIndex,
      };

      setMessages((prev) => [...prev, newVarMessage]);
      showToast("Generated new variation! ✨", "success");
      router.refresh();
    } catch (err) {
      console.error(err);
      showToast("Failed to generate more variations.", "error");
    } finally {
      setIsGeneratingMoreForId(null);
      setGeneratingMoreStream("");
    }
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateName.trim() || !rawText.trim()) {
      showToast("Please enter a name for the template.", "warning");
      return;
    }
    setSavingTemplate(true);

    try {
      const res = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: templateName,
          inputText: rawText.trim(),
          toneSetting,
          parentTone,
          icon: templateIcon,
        }),
      });

      if (!res.ok) throw new Error("Failed to save template");

      showToast("Template saved successfully! 📝", "success");
      setTemplateName("");
      setTemplateIcon("📝");
      setShowTemplateModal(false);
      window.dispatchEvent(new CustomEvent("refresh-templates"));
    } catch (err) {
      console.error(err);
      showToast("Failed to save template.", "error");
    } finally {
      setSavingTemplate(false);
    }
  };

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedText = rawText.trim();
    if (!trimmedText) {
      setError("Please enter some text to translate.");
      return;
    }

    // Client-side character count limit validation
    if (trimmedText.length > currentMaxChars) {
      const normalizedTier = (subscriptionTier?.toLowerCase() ||
        "free") as TierName;
      setUpgradeContext({
        error: "character_limit",
        limit: currentMaxChars,
        inputLength: trimmedText.length,
        tier: normalizedTier,
        message: `Your message exceeds the ${currentMaxChars} character limit.`,
      });
      setIsUpgradeOpen(true);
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
        let errorData: {
          error?: string;
          limit?: number;
          used?: number;
          inputLength?: number;
          tier?: string;
          message?: string;
        } | null = null;
        try {
          errorData = await response.json();
        } catch {
          // not JSON
        }

        setIsStreaming(false);
        setStreamedOutput("");

        if (errorData && errorData.error) {
          if (errorData.error === "abuse_detected") {
            setError(
              "Too many requests from this account. Please slow down and try again later.",
            );
          } else if (
            errorData.error === "daily_limit" ||
            errorData.error === "character_limit" ||
            errorData.error === "rate_limit"
          ) {
            setUpgradeContext({
              error: errorData.error,
              limit: errorData.limit ?? 0,
              used: errorData.used,
              inputLength: errorData.inputLength,
              tier: (errorData.tier || "free") as TierName,
              message: errorData.message || "Limit reached.",
            });
            setIsUpgradeOpen(true);
          }
          return;
        }

        const errText = await response.text();
        throw new Error(
          errText || "Error communicating with translation engine.",
        );
      }

      // Check for streak metadata headers
      const streakUpdated = response.headers.get("x-streak-updated") === "true";
      const newStreakCount = response.headers.get("x-new-streak-count");
      const milestoneReached = response.headers.get("x-milestone-reached");
      const freezeUsed =
        response.headers.get("x-streak-freeze-used") === "true";
      const streakReset = response.headers.get("x-streak-reset") === "true";

      if (streakUpdated) {
        if (streakReset) {
          showToast("Streak reset to 1d. Keep it up!", "info");
        } else if (freezeUsed) {
          showToast("❄️ Streak saved today using a freeze!", "info");
        } else if (milestoneReached) {
          showToast(
            `🔥 ${milestoneReached}-day milestone reached! Amazing! 🎉`,
            "success",
            6000,
          );
          window.dispatchEvent(
            new CustomEvent("push-notification", {
              detail: {
                type: "streak",
                message: `🔥 Streak Milestone: You reached a ${milestoneReached}-day active streak! Keep up the great work! 🎉`,
              },
            }),
          );
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 4500);
        } else {
          showToast(`🔥 Streak incremented to ${newStreakCount}d!`, "success");
        }
        // Force refresh the router to pull latest streak stats
        router.refresh();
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
        id: generateUniqueId(),
        raw_text: trimmedText,
        polite_text: finalPoliteText,
        tone_setting: toneSetting,
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, newMessage]);
      setRawText("");
      setStreamedOutput("");
      setIsStreaming(false);
      setCurrentDailyUsed((prev) => prev + 1);
      window.dispatchEvent(new CustomEvent("increment-usage"));

      // Check daily limit warning
      const nextUsed = currentDailyUsed + 1;
      const remaining = currentDailyLimit - nextUsed;
      if (currentDailyLimit !== Infinity && remaining >= 0 && remaining <= 2) {
        window.dispatchEvent(
          new CustomEvent("push-notification", {
            detail: {
              type: "limit",
              message:
                remaining === 0
                  ? "⚠️ You have reached your daily translation limit today!"
                  : `⚠️ Approaching daily limit: ${remaining} translation${remaining === 1 ? "" : "s"} remaining today.`,
            },
          }),
        );
      }

      // Clear saved draft after successful translation
      try {
        localStorage.removeItem("mms_draft");
      } catch {
        // Ignore
      }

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

  // Group messages by turn (parent message)
  const groupedMessages = React.useMemo(() => {
    const parentMap = new Map<
      string,
      { parent: Message | null; variations: Message[] }
    >();

    messages.forEach((msg) => {
      if (msg.parent_message_id) {
        const group = parentMap.get(msg.parent_message_id);
        if (group) {
          group.variations.push(msg);
        } else {
          parentMap.set(msg.parent_message_id, {
            parent: null,
            variations: [msg],
          });
        }
      } else {
        const existingGroup = parentMap.get(msg.id);
        if (existingGroup) {
          existingGroup.parent = msg;
        } else {
          parentMap.set(msg.id, {
            parent: msg,
            variations: [],
          });
        }
      }
    });

    const list: { parent: Message; variations: Message[] }[] = [];
    messages.forEach((msg) => {
      if (!msg.parent_message_id) {
        const group = parentMap.get(msg.id);
        if (group && group.parent) {
          const vars = [group.parent, ...group.variations];
          vars.sort((a, b) => {
            const idxA =
              a.variation_index !== null && a.variation_index !== undefined
                ? a.variation_index
                : 0;
            const idxB =
              b.variation_index !== null && b.variation_index !== undefined
                ? b.variation_index
                : 0;
            return idxA - idxB;
          });
          list.push({
            parent: group.parent,
            variations: vars,
          });
        }
      }
    });

    return list;
  }, [messages]);

  const streamingVariations = React.useMemo(() => {
    if (!streamedOutput) return [];
    return streamedOutput.split("\n---VARIATION---\n");
  }, [streamedOutput]);

  const hasMessages = messages.length > 0 || isStreaming;

  return (
    <div className="flex-1 flex flex-col justify-between min-h-screen relative bg-background">
      {/* Top Navigation Row */}
      <div className="w-full bg-background/70 dark:bg-card/40 backdrop-blur-lg sticky top-0 z-20 border-b border-border/40 py-2 px-4 sm:py-3.5 sm:px-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Left Side */}
        <div className="flex items-center justify-between lg:justify-start gap-2.5 sm:gap-3 flex-wrap lg:flex-1 min-w-0">
          {/* Top Parent Tone Selection Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">
              Make Me Sound
            </span>
            <div className="relative">
              <select
                value={parentTone}
                onChange={(e) => handleParentToneChange(e.target.value)}
                className="appearance-none bg-card/65 dark:bg-card/30 hover:bg-muted text-foreground border border-border/40 font-bold text-xs py-1.5 pl-2.5 pr-7 rounded-lg transition-all cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary/50 sm:pl-3 sm:pr-8 shadow-sm"
              >
                {TONE_PRESETS.map((group) => (
                  <option key={group.group} value={group.group}>
                    {group.group}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-foreground">
                <svg
                  className="fill-current h-3 w-3 sm:h-3.5 sm:w-3.5"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Tabs Switcher */}
        <div className="flex items-center bg-muted/60 dark:bg-muted/40 p-1 rounded-lg border border-border/50 shrink-0 self-center shadow-sm">
          <button
            onClick={() => setWorkspaceTab("translate")}
            className={cn(
              "flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-md transition-all cursor-pointer",
              workspaceTab === "translate"
                ? "bg-background text-foreground shadow-neo-sm ring-1 ring-border"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/30",
            )}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
            Translate
          </button>
          <button
            onClick={() => setWorkspaceTab("dictionary")}
            className={cn(
              "flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-md transition-all cursor-pointer",
              workspaceTab === "dictionary"
                ? "bg-background text-foreground shadow-neo-sm ring-1 ring-border"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/30",
            )}
          >
            <BookA className="w-3.5 h-3.5 text-primary" />
            Dictionary
          </button>
          <button
            onClick={() => setWorkspaceTab("templates")}
            className={cn(
              "flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-md transition-all cursor-pointer",
              workspaceTab === "templates"
                ? "bg-background text-foreground shadow-neo-sm ring-1 ring-border"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/30",
            )}
          >
            <Blocks className="w-3.5 h-3.5 text-primary" />
            Templates
          </button>
        </div>

        {/* Right Side */}
        <div className="flex items-center justify-between lg:justify-end gap-2.5 sm:gap-4 flex-wrap lg:flex-1 min-w-0">
          <Link
            href="/pricing"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "rounded-md font-bold px-4 text-sm",
            )}
          >
            {subscriptionTier === "silver" && "Premium · Silver plan"}
            {subscriptionTier === "gold" && "Premium · Gold plan"}
            {subscriptionTier !== "silver" && subscriptionTier !== "gold" && (
              <span className="underline underline-offset-1">
                Free plan · Upgrade
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col justify-center min-h-0">
        {workspaceTab === "dictionary" ? (
          <div className="max-w-4xl w-full mx-auto px-6 py-8 flex-1 flex flex-col min-h-0">
            <DictionaryTab />
          </div>
        ) : workspaceTab === "templates" ? (
          <div className="max-w-4xl w-full mx-auto px-6 py-8 flex-1 flex flex-col min-h-0">
            <TemplatesTab />
          </div>
        ) : (
          <>
            {!hasMessages ? (
              !onboardingSeen ? (
                <OnboardingWelcome userName={userName} />
              ) : (
                /* Empty Workspace Welcome Screen (Claude Style) */
                <div className="max-w-3xl w-full mx-auto px-6 py-12 flex flex-col items-center justify-center">
                  {/* Greeting */}
                  <div className="flex items-center gap-2 mb-4">
                    <svg
                      className="w-8 h-8 text-amber-500 shrink-0"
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
                    <h2 className="font-extrabold text-3xl sm:text-4xl text-foreground tracking-tight">
                      {getGreeting()}, {userName}.
                    </h2>
                  </div>

                  {/* Input Card */}
                  <div className="w-full bg-card/65 dark:bg-card/30 backdrop-blur-md border border-border/40 shadow-md rounded-xl p-4 transition-all duration-300 hover:shadow-lg focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/10">
                    <form onSubmit={handleTranslate} className="space-y-3">
                      <Textarea
                        required
                        disabled={isStreaming || isPending}
                        placeholder="Paste something you're working on"
                        value={rawText}
                        onChange={(e) => setRawText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                            e.preventDefault();
                            handleTranslate(e);
                          }
                        }}
                        className="w-full min-h-[90px] max-h-[220px] border-0 bg-transparent shadow-none px-0 py-0 focus-visible:ring-0 focus-visible:border-transparent resize-none leading-relaxed text-foreground text-md"
                      />

                      <div className="flex items-center justify-between pt-2 border-t border-border/30">
                        {/* Left: Attachment Plus Button & Character Count */}
                        <div className="flex items-center gap-3 select-none">
                          <Button
                            type="button"
                            disabled={isStreaming || isPending}
                            variant="outline"
                            size="icon-xs"
                            className="rounded-full cursor-pointer shadow-none shrink-0"
                          >
                            <PlusIcon className="w-4 h-4" />
                          </Button>
                          {rawText.length > 0 && (
                            <span
                              className={`text-[11px] font-mono font-bold ${
                                rawText.length > currentMaxChars
                                  ? "text-rose-500 font-extrabold animate-pulse"
                                  : rawText.length > currentMaxChars * 0.8
                                    ? "text-amber-500"
                                    : "text-muted-foreground"
                              }`}
                            >
                              {rawText.length} / {currentMaxChars}
                            </span>
                          )}
                        </div>

                        {/* Right: Controls & Send */}
                        <div className="flex items-center gap-3">
                          {/* Tone Selector Dropdown */}
                          <div className="relative">
                            <select
                              disabled={isStreaming || isPending}
                              value={toneSetting}
                              onChange={(e) => setToneSetting(e.target.value)}
                              className="appearance-none bg-card/75 dark:bg-card/45 hover:bg-muted text-foreground border border-border/40 font-bold text-[11px] py-1.5 pl-3 pr-8 rounded-lg transition-all cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary/40 shadow-sm"
                            >
                              {TONE_PRESETS.find(
                                (g) => g.group === parentTone,
                              )?.options.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-foreground">
                              <svg
                                className="fill-current h-3.5 w-3.5 text-muted-foreground"
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 20 20"
                              >
                                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                              </svg>
                            </div>
                          </div>

                          {/* Save Template Button */}
                          {rawText.trim().length > 0 && (
                            <Button
                              type="button"
                              onClick={() => setShowTemplateModal(true)}
                              variant="ghost"
                              size="icon-sm"
                              className="text-muted-foreground hover:text-primary rounded-lg"
                              title="Save as Template"
                            >
                              <Save className="w-4 h-4" />
                            </Button>
                          )}

                          {/* Audio Icons */}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground hover:text-foreground rounded-lg"
                            title="Speech to text"
                          >
                            <Mic className="w-4 h-4" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground hover:text-foreground rounded-lg"
                            title="Voice output"
                          >
                            <Volume2 className="w-4 h-4" />
                          </Button>

                          {/* Submit Send Button */}
                          <Button
                            type="submit"
                            disabled={
                              isStreaming || isPending || !rawText.trim()
                            }
                            variant="default"
                            size="icon-sm"
                            className="rounded-full shrink-0"
                            title="Translate"
                          >
                            {isStreaming || isPending ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <ArrowUp className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </form>
                  </div>

                  {/* Suggestion Quick Actions */}
                  <div className="flex flex-col mt-5 w-full max-w-3xl mx-auto">
                    <div className="flex flex-col">
                      {SUGGESTIONS.map((item, index) => {
                        return (
                          <React.Fragment key={item.prompt}>
                            <button
                              type="button"
                              onClick={() => setRawText(item.prompt)}
                              className="w-full text-left py-3 px-2 hover:bg-muted/30 rounded-lg cursor-pointer transition-colors flex items-center select-none"
                            >
                              <p className="text-sm text-muted-foreground font-semibold italic">
                                {item.prompt}
                              </p>
                            </button>
                            {index < SUGGESTIONS.length - 1 && (
                              <div className="border-b border-border/40 my-1" />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  </div>

                  {error && (
                    <div className="mt-4 w-full p-3 bg-red-50 border-2 border-destructive text-destructive text-xs rounded-xl flex items-center gap-2 font-semibold shadow-neo">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}
                </div>
              )
            ) : (
              /* Conversation Messages Thread */
              <div className="flex-1 w-full mx-auto px-4 sm:px-6 py-6 space-y-10 pb-36 max-w-3xl">
                <div className="space-y-12">
                  {groupedMessages.map((group) => {
                    const { parent, variations } = group;
                    const isParentGenerating =
                      isGeneratingMoreForId === parent.id;
                    const normalizedTier = (subscriptionTier?.toLowerCase() ||
                      "free") as TierName;
                    const isPaid =
                      normalizedTier === "silver" || normalizedTier === "gold";

                    const showGenerateMore =
                      isPaid &&
                      (normalizedTier === "gold" || variations.length < 3);

                    // Build deck variations list including virtual loading card
                    const deckVariations = [...variations];
                    if (isParentGenerating) {
                      deckVariations.push({
                        id: "temp-generating",
                        raw_text: parent.raw_text,
                        polite_text: generatingMoreStream || "",
                        tone_setting: parent.tone_setting,
                        created_at: new Date().toISOString(),
                        parent_message_id: parent.id,
                        variation_index: variations.length,
                      });
                    }

                    // Active variation logic
                    const activeVarId = isParentGenerating
                      ? "temp-generating"
                      : viewedVariations[parent.id] ||
                        chosenVariations[parent.id] ||
                        (variations.length > 0 ? variations[0].id : null);

                    const activeVarIndex = deckVariations.findIndex(
                      (v) => v.id === activeVarId,
                    );

                    return (
                      <div
                        key={parent.id}
                        className="space-y-4 group/item max-w-2xl mx-auto w-full"
                      >
                        {/* Raw Input (From User) */}
                        <div className="flex items-start justify-between gap-4 bg-muted/30 dark:bg-card/30 border border-border/30 p-4 rounded-2xl max-w-xl ml-auto shadow-sm transition-all duration-300">
                          <div className="space-y-1">
                            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block">
                              Raw Input
                            </span>
                            <p className="text-foreground text-sm leading-relaxed font-semibold whitespace-pre-wrap">
                              {parent.raw_text}
                            </p>
                          </div>
                          <Button
                            type="button"
                            onClick={() => handleRegenerate(parent)}
                            variant="outline"
                            size="icon-xs"
                            className="opacity-0 group-hover/item:opacity-100 shrink-0 rounded-md transition-opacity duration-200"
                            title="Load back to input"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </Button>
                        </div>

                        {/* Tab Selector for Deck */}
                        <div className="flex flex-wrap items-center gap-2 mb-1 select-none">
                          {deckVariations.map((v, vIndex) => {
                            const isVGenerating = v.id === "temp-generating";
                            const isSelected = v.id === activeVarId;
                            return (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() => {
                                  if (!isVGenerating) {
                                    setViewedVariations((prev) => ({
                                      ...prev,
                                      [parent.id]: v.id,
                                    }));
                                  }
                                }}
                                className={cn(
                                  "px-3.5 py-1.5 rounded-full text-[10px] font-bold transition-all duration-300 border cursor-pointer",
                                  isSelected
                                    ? "bg-primary text-primary-foreground border-transparent shadow-md shadow-primary/20 scale-105"
                                    : "bg-card/50 dark:bg-card/30 backdrop-blur-sm text-muted-foreground border-border/40 hover:text-foreground hover:bg-card/85 hover:scale-[1.02]",
                                )}
                              >
                                {isVGenerating ? (
                                  <span className="flex items-center gap-1">
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    Gen {String.fromCharCode(65 + vIndex)}...
                                  </span>
                                ) : (
                                  `Var ${String.fromCharCode(65 + vIndex)}`
                                )}
                              </button>
                            );
                          })}

                          {showGenerateMore && (
                            <Button
                              type="button"
                              disabled={
                                isGeneratingMoreForId !== null || isStreaming
                              }
                              onClick={() =>
                                handleGenerateMore(parent, variations)
                              }
                              variant="outline"
                              size="xs"
                              className="rounded-full font-bold px-3 py-1 hover:translate-x-0 hover:translate-y-0"
                            >
                              {isParentGenerating ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <PlusIcon className="w-3 h-3" />
                              )}
                              {isParentGenerating ? "Generating..." : "More"}
                            </Button>
                          )}
                        </div>

                        {/* Output Variations Deck */}
                        <div className="relative h-[250px] sm:h-[210px] w-full">
                          {deckVariations.map((v, vIndex) => {
                            const isChosen =
                              chosenVariations[parent.id] === v.id;
                            const isShared = !!activeShares[v.id];
                            const isActive = v.id === activeVarId;
                            const isVGenerating = v.id === "temp-generating";

                            // Relative offset for 3D stack
                            const offsetIdx = isActive
                              ? 0
                              : (vIndex -
                                  activeVarIndex +
                                  deckVariations.length) %
                                deckVariations.length;

                            return (
                              <div
                                key={v.id}
                                style={{
                                  transform: isActive
                                    ? "translateY(0px) scale(1) rotate(0deg)"
                                    : `translateY(${12 + offsetIdx * 6}px) scale(${1 - offsetIdx * 0.03}) rotate(${offsetIdx * 0.5 - 0.25}deg)`,
                                  zIndex: isActive ? 10 : 10 - offsetIdx,
                                  opacity: isActive
                                    ? 1
                                    : 0.35 - offsetIdx * 0.12,
                                }}
                                onClick={() => {
                                  if (!isActive && !isVGenerating) {
                                    setViewedVariations((prev) => ({
                                      ...prev,
                                      [parent.id]: v.id,
                                    }));
                                  }
                                }}
                                className={cn(
                                  "absolute top-0 left-0 w-full h-full p-5 rounded-2xl transition-all duration-500 ease-out flex flex-col justify-between bg-card/90 dark:bg-card/65 backdrop-blur-md border border-border/40 shadow-md",
                                  isActive
                                    ? "pointer-events-auto"
                                    : "cursor-pointer select-none hover:shadow-lg",
                                  isChosen &&
                                    isActive &&
                                    "border border-emerald-500/80 shadow-[0_4px_20px_-2px_rgba(16,185,129,0.12)] bg-card/95",
                                )}
                              >
                                {/* Overlay to cycle cards on click when they are in the background */}
                                {!isActive && (
                                  <div className="absolute inset-0 bg-transparent z-20 cursor-pointer rounded-2xl" />
                                )}

                                <div className="space-y-3 overflow-y-auto pr-1 flex-1">
                                  <div className="flex items-center justify-between border-b border-border/10 pb-2">
                                    <span className="px-2.5 py-0.5 rounded-full bg-muted border border-border/20 text-foreground text-[10px] font-black uppercase tracking-wider">
                                      {isVGenerating
                                        ? "Generating..."
                                        : `Variation ${String.fromCharCode(65 + vIndex)} · ${getToneLabel(v.tone_setting)}`}
                                    </span>
                                    {!isVGenerating && vIndex === 0 && (
                                      <span
                                        className="text-[10px] text-muted-foreground font-bold"
                                        suppressHydrationWarning
                                      >
                                        {new Date(
                                          v.created_at,
                                        ).toLocaleTimeString([], {
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}
                                      </span>
                                    )}
                                  </div>

                                  {isVGenerating && !generatingMoreStream ? (
                                    <div className="space-y-2 py-2">
                                      <div className="h-4 bg-muted rounded w-5/6 animate-pulse" />
                                      <div className="h-4 bg-muted rounded w-4/6 animate-pulse" />
                                    </div>
                                  ) : (
                                    <p className="text-foreground text-sm leading-relaxed whitespace-pre-wrap font-medium">
                                      {v.polite_text}
                                    </p>
                                  )}
                                </div>

                                {/* Actions block only visible on active non-loading card */}
                                {isActive && !isVGenerating && (
                                  <div className="flex justify-between items-center gap-2 pt-3 border-t border-border/10 mt-2 shrink-0">
                                    <Button
                                      type="button"
                                      onClick={() =>
                                        handlePickVariation(parent.id, v.id)
                                      }
                                      variant={
                                        isChosen ? "secondary" : "outline"
                                      }
                                      size="sm"
                                      className="rounded-lg font-bold"
                                    >
                                      {isChosen ? (
                                        <>
                                          <Check className="w-3.5 h-3.5" />
                                          Picked
                                        </>
                                      ) : (
                                        "Pick this one"
                                      )}
                                    </Button>

                                    <div className="flex items-center gap-1.5">
                                      <Button
                                        type="button"
                                        disabled={v.id.startsWith("0.")}
                                        onClick={() => handleToggleShare(v.id)}
                                        variant={
                                          isShared ? "default" : "outline"
                                        }
                                        size="icon-sm"
                                        className={cn(
                                          "rounded-lg shrink-0",
                                          isShared &&
                                            "bg-primary text-primary-foreground border border-border shadow-neo",
                                        )}
                                        title={
                                          isShared
                                            ? "Copy Share Link (Shared)"
                                            : "Share"
                                        }
                                      >
                                        {isShared ? (
                                          <span className="text-[10px] font-extrabold px-1">
                                            Shared ✓
                                          </span>
                                        ) : (
                                          <Share2 className="w-3.5 h-3.5" />
                                        )}
                                      </Button>

                                      <Button
                                        type="button"
                                        disabled={v.id.startsWith("0.")}
                                        onClick={() =>
                                          handleToggleFavorite(
                                            v.id,
                                            favoritedMessageIds.has(v.id),
                                          )
                                        }
                                        variant={
                                          favoritedMessageIds.has(v.id)
                                            ? "destructive"
                                            : "outline"
                                        }
                                        size="icon-sm"
                                        className="rounded-lg shrink-0"
                                        title="Favorite"
                                      >
                                        {v.id.startsWith("0.") ? (
                                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                          <Heart
                                            className={cn(
                                              "w-3.5 h-3.5",
                                              favoritedMessageIds.has(v.id)
                                                ? "fill-current"
                                                : "",
                                            )}
                                          />
                                        )}
                                      </Button>

                                      <Button
                                        type="button"
                                        onClick={() =>
                                          handleCopy(v.polite_text, v.id)
                                        }
                                        variant="outline"
                                        size="icon-sm"
                                        className="rounded-lg shrink-0"
                                        title="Copy Text"
                                      >
                                        {copiedId === v.id ? (
                                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                                        ) : (
                                          <Copy className="w-3.5 h-3.5" />
                                        )}
                                      </Button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Loading / Skeletal Stream Workspace */}
                {isStreaming && (
                  <div className="space-y-4 group/item max-w-2xl mx-auto w-full">
                    {/* Raw Input (From User) */}
                    <div className="bg-muted/60 border border-border p-4 rounded-2xl max-w-xl ml-auto shadow-neo">
                      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block mb-1">
                        Raw Input
                      </span>
                      <p className="text-foreground text-sm font-semibold whitespace-pre-wrap">
                        {rawText}
                      </p>
                    </div>

                    {/* Stream Tab Selector */}
                    <div className="flex flex-wrap items-center gap-2 mb-1 select-none">
                      {streamingVariations.map((_, idx) => {
                        const activeStreamId =
                          viewedVariations["streaming"] || "0";
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setViewedVariations((prev) => ({
                                ...prev,
                                streaming: String(idx),
                              }))
                            }
                            className={cn(
                              "px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all duration-200 border cursor-pointer",
                              String(idx) === activeStreamId
                                ? "bg-primary text-primary-foreground border-transparent shadow-neo scale-105"
                                : "bg-card text-muted-foreground border-border hover:text-foreground hover:scale-[1.02]",
                            )}
                          >
                            Var {String.fromCharCode(65 + idx)}
                          </button>
                        );
                      })}
                      {streamingVariations.length === 0 && (
                        <span className="px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-card text-muted-foreground border border-border flex items-center gap-1.5">
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-foreground" />
                          Thinking...
                        </span>
                      )}
                    </div>

                    {/* Stream Output Deck */}
                    <div className="relative h-[250px] sm:h-[210px] w-full">
                      {streamingVariations.map((text, idx) => {
                        const activeStreamId =
                          viewedVariations["streaming"] || "0";
                        const activeStreamIndex = parseInt(activeStreamId) || 0;
                        const isActive = String(idx) === activeStreamId;
                        const offsetIdx = isActive
                          ? 0
                          : (idx -
                              activeStreamIndex +
                              streamingVariations.length) %
                            streamingVariations.length;

                        return (
                          <div
                            key={idx}
                            style={{
                              transform: isActive
                                ? "translateY(0px) scale(1) rotate(0deg)"
                                : `translateY(${12 + offsetIdx * 6}px) scale(${1 - offsetIdx * 0.03}) rotate(${offsetIdx * 0.5 - 0.25}deg)`,
                              zIndex: isActive ? 10 : 10 - offsetIdx,
                              opacity: isActive ? 1 : 0.35 - offsetIdx * 0.12,
                            }}
                            onClick={() => {
                              if (!isActive) {
                                setViewedVariations((prev) => ({
                                  ...prev,
                                  streaming: String(idx),
                                }));
                              }
                            }}
                            className={cn(
                              "absolute top-0 left-0 w-full h-full p-5 rounded-2xl transition-all duration-500 ease-out flex flex-col justify-between bg-card border border-border shadow-neo",
                              isActive
                                ? "pointer-events-auto"
                                : "cursor-pointer select-none hover:shadow-neo-lg",
                            )}
                          >
                            {!isActive && (
                              <div className="absolute inset-0 bg-transparent z-20 cursor-pointer rounded-2xl" />
                            )}

                            <div className="space-y-3 overflow-y-auto pr-1">
                              <div className="flex items-center justify-between border-b border-border/10 pb-2">
                                <span className="px-2.5 py-0.5 rounded-full bg-muted border border-border/10 text-foreground text-[10px] font-black uppercase tracking-wider">
                                  Variation {String.fromCharCode(65 + idx)} ·{" "}
                                  {getToneLabel(toneSetting)}
                                </span>
                                <span className="text-xs text-muted-foreground flex items-center gap-1.5 font-bold">
                                  <Loader2 className="w-3 h-3 animate-spin text-foreground" />
                                  Streaming...
                                </span>
                              </div>

                              {text ? (
                                <p className="text-foreground text-sm leading-relaxed whitespace-pre-wrap font-medium">
                                  {text}
                                </p>
                              ) : (
                                <div className="space-y-2 py-2">
                                  <div className="h-4 bg-muted rounded w-5/6 animate-pulse" />
                                  <div className="h-4 bg-muted rounded w-4/6 animate-pulse" />
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {streamingVariations.length === 0 && (
                        <div className="absolute top-0 left-0 w-full h-full p-5 rounded-2xl bg-card border border-border shadow-neo flex flex-col justify-between">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between border-b border-border/10 pb-2">
                              <span className="px-2.5 py-0.5 rounded-full bg-muted border border-border/10 text-muted-foreground text-[10px] font-black uppercase tracking-wider">
                                Variation A · {getToneLabel(toneSetting)}
                              </span>
                              <span className="text-xs text-muted-foreground flex items-center gap-1.5 font-bold">
                                <Loader2 className="w-3 h-3 animate-spin text-foreground" />
                                Thinking...
                              </span>
                            </div>
                            <div className="space-y-2 py-2">
                              <div className="h-4 bg-muted rounded w-5/6 animate-pulse" />
                              <div className="h-4 bg-muted rounded w-4/6 animate-pulse" />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {error && (
                  <div className="mt-4 p-3 bg-red-50 border border-destructive text-destructive text-xs rounded-2xl flex items-center gap-2 font-semibold shadow-neo max-w-2xl mx-auto">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div ref={bottomRef} />
              </div>
            )}
          </>
        )}
      </div>

      {/* Floating Interactive Input Box (Only when message logs are present) */}
      {workspaceTab === "translate" && hasMessages && (
        <div className="sticky bottom-0 left-0 w-full bg-linear-to-t from-background via-background to-transparent pt-12 pb-6 px-4">
          <div className="max-w-2xl w-full mx-auto bg-card border border-border shadow-neo-lg rounded-2xl p-4 transition-all duration-200 hover:scale-[1.01]">
            <form onSubmit={handleTranslate} className="space-y-3">
              <Textarea
                required
                disabled={isStreaming || isPending}
                placeholder="Paste something you're working on"
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                    e.preventDefault();
                    handleTranslate(e);
                  }
                }}
                className="w-full min-h-[70px] max-h-[160px] border-0 bg-transparent shadow-none px-0 py-0 focus-visible:ring-0 focus-visible:border-transparent resize-none leading-relaxed text-foreground text-sm"
              />

              <div className="flex items-center justify-between pt-2 border-t border-border/10">
                {/* Left: Active Voice Badge & Character Count */}
                <div className="flex items-center gap-3 select-none">
                  <div className="flex items-center gap-2">
                    {/* Tone Selector Dropdown */}
                    <div className="relative">
                      <select
                        disabled={isStreaming || isPending}
                        value={toneSetting}
                        onChange={(e) => setToneSetting(e.target.value)}
                        className="appearance-none bg-card hover:bg-muted text-foreground border border-border font-bold text-[11px] py-1.5 pl-3 pr-8 rounded-lg transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
                      >
                        {TONE_PRESETS.find(
                          (g) => g.group === parentTone,
                        )?.options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-foreground">
                        <svg
                          className="fill-current h-3.5 w-3.5"
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                        </svg>
                      </div>
                    </div>
                  </div>
                  {rawText.length > 0 && (
                    <span
                      className={`text-[11px] font-mono font-bold ${
                        rawText.length > currentMaxChars
                          ? "text-rose-500 font-extrabold animate-pulse"
                          : rawText.length > currentMaxChars * 0.8
                            ? "text-amber-500"
                            : "text-muted-foreground"
                      }`}
                    >
                      {rawText.length} / {currentMaxChars}
                    </span>
                  )}
                </div>

                {/* Right: Controls & Send */}
                <div className="flex items-center gap-3">
                  {/* Save Template Button */}
                  {rawText.trim().length > 0 && (
                    <Button
                      type="button"
                      onClick={() => setShowTemplateModal(true)}
                      variant="ghost"
                      size="icon-sm"
                      className="text-muted-foreground hover:text-foreground rounded-lg"
                      title="Save as Template"
                    >
                      <Save className="w-4 h-4" />
                    </Button>
                  )}

                  {/* Audio Icons */}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="text-muted-foreground hover:text-foreground rounded-lg"
                    title="Speech to text"
                  >
                    <Mic className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="text-muted-foreground hover:text-foreground rounded-lg"
                    title="Voice output"
                  >
                    <Volume2 className="w-4 h-4" />
                  </Button>

                  {/* Submit Send Button */}
                  <Button
                    type="submit"
                    disabled={
                      isStreaming ||
                      isPending ||
                      !rawText.trim() ||
                      rawText.length > maxChars
                    }
                    variant="default"
                    size="icon-sm"
                    className="rounded-full shrink-0"
                    title="Translate"
                  >
                    {isStreaming || isPending ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ArrowUp className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        context={upgradeContext}
      />

      <Dialog open={showTemplateModal} onOpenChange={setShowTemplateModal}>
        <DialogContent className="max-w-md p-6 bg-card border-2 border-border shadow-neo-lg rounded-xl">
          <DialogHeader className="items-center text-center">
            <div className="mb-2 p-3 bg-primary/10 border-2 border-border rounded-xl text-primary shadow-neo w-fit">
              <Save className="w-6 h-6" />
            </div>
            <DialogTitle className="text-xl font-black">
              Save as Template
            </DialogTitle>
            <DialogDescription className="text-xs">
              Create a reusable preset from your current draft and active voice.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveTemplate} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
                Template Name
              </label>
              <Input
                type="text"
                required
                placeholder="e.g., Request Extension, Urgent Follow-Up"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
                Select Icon
              </label>
              <div className="flex flex-wrap gap-2 justify-center">
                {["📝", "💡", "💬", "🔥", "💌", "💼", "✨", "📌", "📣"].map(
                  (emoji) => (
                    <Button
                      key={emoji}
                      type="button"
                      onClick={() => setTemplateIcon(emoji)}
                      variant={templateIcon === emoji ? "default" : "outline"}
                      size="sm"
                      className="w-10 h-10 rounded-lg text-lg flex items-center justify-center p-0"
                    >
                      {emoji}
                    </Button>
                  ),
                )}
              </div>
            </div>

            {/* Preset Preview Box */}
            <div className="bg-muted border-2 border-border rounded-xl p-4 text-left space-y-2.5 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">
                  Voice Preset Settings
                </span>
                <span className="px-2 py-0.5 bg-primary/15 border-2 border-border text-primary text-[9px] font-black rounded uppercase tracking-wide">
                  {getToneLabel(toneSetting)}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider block">
                  Saved Text Preview
                </span>
                <p className="text-foreground/80 text-xs whitespace-pre-wrap line-clamp-3 leading-relaxed font-semibold">
                  {rawText}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex flex-col gap-3">
              <Button
                type="submit"
                disabled={savingTemplate || !templateName.trim()}
                variant="secondary"
                className="w-full font-bold"
              >
                {savingTemplate ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Create Template"
                )}
              </Button>
              <Button
                type="button"
                onClick={() => setShowTemplateModal(false)}
                variant="outline"
                className="w-full font-bold"
              >
                Cancel
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      {showConfetti && <Confetti />}

      {/* Floating Quick-Add Tooltip */}
      {tooltipPos && selectedText && (
        <div
          style={{
            position: "fixed",
            left: `${tooltipPos.x}px`,
            top: `${tooltipPos.y}px`,
            transform: "translateX(-50%)",
            zIndex: 100,
          }}
          className="animate-scale-up"
        >
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()} // Keep selection active!
            onClick={handleQuickAddToDictionary}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-card hover:bg-neutral-50 dark:hover:bg-muted border-2 border-border text-foreground text-[10px] font-black uppercase tracking-wider rounded-xl shadow-neo cursor-pointer transition-all hover:-translate-y-0.5 active:translate-y-0 select-none"
          >
            <BookA className="w-3.5 h-3.5 text-primary" />
            Add to Dictionary
          </button>
        </div>
      )}
    </div>
  );
}
