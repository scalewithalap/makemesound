"use client";

import React, { useState, useTransition, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { initiateConversation } from "@/app/dashboard/actions";
import { BookOpen, Sparkles, Library, CircleHelp } from "lucide-react";
import OnboardingWelcome from "./onboarding";
import DictionaryTab from "../tabs/dictionary";
import LibraryTab from "../tabs/library";
import { trackEventClient } from "@/lib/analytics/client";
import UpgradeModal, { type UpgradeModalContext } from "../modals/upgrade";
import { type TierName } from "@/lib/config/tier-limits";
import { TONE_PRESETS } from "@/lib/config/tones";
import { useToast } from "../../ui/toast";
import { type StreakData } from "../shared/streak-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ToneModal, AddDictionaryModal } from "../modals/workspace-modals";
import { WorkspaceInputForm } from "./input-box";
import { WorkspaceWelcome } from "./welcome";
import { MessageThread } from "./messages";
import {
  TONE_ICONS,
  TONE_ICON_COLORS,
} from "@/components/dashboard/shared/tone-styles";
import {
  getFavoritesCache,
  setFavoritesCache,
  invalidateFavoritesCache,
} from "@/lib/cache/favorites";
import {
  getSharesCache,
  setSharesCache,
  invalidateSharesCache,
} from "@/lib/cache/shares";
import {
  getLibraryCache,
  setLibraryCache,
  invalidateLibraryCache,
} from "@/lib/cache/library";

export interface Message {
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
  initialTab?: string;
  totalConversations?: number;
}

const EMPTY_MESSAGES: Message[] = [];

// Helper to get selection caret coordinates in a textarea for precise tooltip positioning
function getTextareaCaretCoordinates(
  textarea: HTMLTextAreaElement,
  position: number,
) {
  const style = window.getComputedStyle(textarea);

  const div = document.createElement("div");
  document.body.appendChild(div);

  const paddingLeft = parseFloat(style.paddingLeft || "0");
  const paddingRight = parseFloat(style.paddingRight || "0");
  const borderLeftWidth = parseFloat(style.borderLeftWidth || "0");
  const borderTopWidth = parseFloat(style.borderTopWidth || "0");

  const copyProperties = [
    "direction",
    "font-style",
    "font-variant",
    "font-weight",
    "font-stretch",
    "font-size",
    "font-size-adjust",
    "line-height",
    "font-family",
    "text-align",
    "text-transform",
    "text-indent",
    "text-decoration",
    "letter-spacing",
    "word-spacing",
    "tab-size",
    "-moz-tab-size",
  ];

  copyProperties.forEach((prop) => {
    div.style.setProperty(prop, style.getPropertyValue(prop));
  });

  // Manually style the mirror div for layout and wrapping
  div.style.position = "absolute";
  div.style.visibility = "hidden";
  div.style.whiteSpace = "pre-wrap";
  div.style.wordBreak = "break-word";
  div.style.overflowWrap = "break-word";

  // Set padding
  div.style.paddingTop = style.paddingTop;
  div.style.paddingRight = style.paddingRight;
  div.style.paddingBottom = style.paddingBottom;
  div.style.paddingLeft = style.paddingLeft;

  // Set borders to 0 so offsetLeft/offsetTop are relative to the padding boundary
  div.style.borderWidth = "0";
  div.style.borderStyle = "none";

  // Use content-box for the mirror div, and set width to the exact content width of the textarea
  div.style.boxSizing = "content-box";
  const clientWidth =
    textarea.clientWidth || textarea.getBoundingClientRect().width;
  const contentWidth = Math.max(0, clientWidth - paddingLeft - paddingRight);
  div.style.width = `${contentWidth}px`;
  div.style.height = "auto";

  const text = textarea.value.substring(0, position);
  div.textContent = text;

  const span = document.createElement("span");
  span.textContent = textarea.value.substring(position) || ".";
  div.appendChild(span);

  const rect = textarea.getBoundingClientRect();
  const spanOffsetTop = span.offsetTop;
  const spanOffsetLeft = span.offsetLeft;

  const x = rect.left + borderLeftWidth + spanOffsetLeft - textarea.scrollLeft;
  const y = rect.top + borderTopWidth + spanOffsetTop - textarea.scrollTop;

  document.body.removeChild(div);

  return { x, y };
}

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
  initialTab,
  totalConversations = 0,
}: WorkspaceProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [conversationId, setConversationId] = useState<string | undefined>(
    initialConversationId,
  );
  const [workspaceTab, setWorkspaceTab] = useState<
    "transform" | "dictionary" | "library"
  >(() => {
    if (
      initialTab === "transform" ||
      initialTab === "dictionary" ||
      initialTab === "library"
    ) {
      return initialTab;
    }
    return "transform";
  });
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [rawText, setRawText] = useState("");
  const [parentTone, setParentTone] = useState("Professional");
  const [toneSetting, setToneSetting] = useState(
    TONE_PRESETS.find((g) => g.group === "Professional")?.options[0].value ??
      TONE_PRESETS[0].options[0].value,
  );

  // Limits and modal states
  const [currentDailyUsed, setCurrentDailyUsed] = useState(dailyUsed);
  const [currentDailyLimit, setCurrentDailyLimit] = useState(dailyLimit);
  const [currentMaxChars, setCurrentMaxChars] = useState(maxChars);
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isToneModalOpen, setIsToneModalOpen] = useState(false);
  const [upgradeContext, setUpgradeContext] =
    useState<UpgradeModalContext | null>(null);

  // Quick-Add tooltip selection states
  const [selectedText, setSelectedText] = useState("");
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(
    null,
  );

  // Favorites & Library state
  const [favoritedMessageIds, setFavoritedMessageIds] = useState<Set<string>>(
    new Set(),
  );
  const [libraryOutputs, setLibraryOutputs] = useState<Set<string>>(new Set());
  const [addingLibraryId, setAddingLibraryId] = useState<string | null>(null);
  const [showAddDictionaryModal, setShowAddDictionaryModal] = useState(false);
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

  // Restore active workspace tab from localStorage on mount (as fallback if no initialTab cookie was read)
  useEffect(() => {
    if (!initialTab) {
      try {
        const saved = localStorage.getItem("mms_active_tab");
        if (
          saved === "transform" ||
          saved === "dictionary" ||
          saved === "library"
        ) {
          setWorkspaceTab(saved);
        }
      } catch (err) {
        console.error("Failed to load active tab from localStorage:", err);
      }
    }
  }, [initialTab]);

  // Save active workspace tab to localStorage and document.cookie whenever it changes
  useEffect(() => {
    if (workspaceTab !== "transform") {
      setSelectedText("");
      setTooltipPos(null);
    }
    try {
      localStorage.setItem("mms_active_tab", workspaceTab);
      document.cookie = `mms_active_tab=${workspaceTab}; path=/; max-age=31536000; SameSite=Lax`;
    } catch (err) {
      console.error("Failed to save active tab:", err);
    }
  }, [workspaceTab]);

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

  // Track active tab in a ref for mount checks
  const workspaceTabRef = useRef(workspaceTab);
  workspaceTabRef.current = workspaceTab;

  // Draft auto-save: restore on mount (only for new transformation pages)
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
          // Only show toast if user is currently on the transform tab
          if (workspaceTabRef.current === "transform") {
            setTimeout(() => {
              showToast("Draft restored from your last session.", "info", 3000);
            }, 500);
          }
        }
      }
    } catch {
      // Ignore parse errors
    }
  }, [initialConversationId, showToast]);

  // Draft auto-save: debounced save to localStorage
  useEffect(() => {
    // Only save drafts on the new transformation page (no conversation ID yet)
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

  // Load favorites, shares, library and register custom window events
  useEffect(() => {
    async function loadFavs(force = false) {
      if (!force) {
        const cached = getFavoritesCache();
        if (cached) {
          const ids = cached.filter((f) => f.messages).map((f) => f.message_id);
          setFavoritedMessageIds(new Set(ids));
          return;
        }
      }
      try {
        const res = await fetch("/api/favorites");
        if (res.ok) {
          const data = await res.json();
          const ids = data
            .filter((f: { messages?: unknown }) => f.messages)
            .map((f: { message_id: string }) => f.message_id);
          setFavoritedMessageIds(new Set(ids));
          setFavoritesCache(data);
        }
      } catch (err) {
        console.error("Failed to load favorites on mount:", err);
      }
    }

    async function loadShares(force = false) {
      if (!force) {
        const cached = getSharesCache();
        if (cached) {
          const shares: Record<string, string> = {};
          cached.forEach((s) => {
            shares[s.message_id] = s.share_slug;
          });
          setActiveShares(shares);
          return;
        }
      }
      try {
        const res = await fetch("/api/share");
        if (res.ok) {
          const data = await res.json();
          const shares: Record<string, string> = {};
          data.forEach((s: { message_id: string; share_slug: string }) => {
            shares[s.message_id] = s.share_slug;
          });
          setActiveShares(shares);
          setSharesCache(data);
        }
      } catch (err) {
        console.error("Failed to load shares on mount:", err);
      }
    }

    async function loadLibrary(force = false) {
      if (!force) {
        const cached = getLibraryCache();
        if (cached) {
          const outputs = cached.map((item) => item.generated_text);
          setLibraryOutputs(new Set(outputs));
          return;
        }
      }
      try {
        const res = await fetch("/api/library");
        if (res.ok) {
          const data = await res.json();
          const outputs = data.map(
            (item: { generated_text: string }) => item.generated_text,
          );
          setLibraryOutputs(new Set(outputs));
          setLibraryCache(data);
        }
      } catch (err) {
        console.error("Failed to load library on mount:", err);
      }
    }

    loadFavs();
    loadShares();
    loadLibrary();

    // Event listeners
    const handleFavsRefresh = () => {
      loadFavs(true);
    };

    const handleLibraryStatusRefresh = () => {
      loadLibrary(true);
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
      } else if (
        customEvent.detail === "library" ||
        customEvent.detail === "templates"
      ) {
        setWorkspaceTab("library");
      } else if (customEvent.detail === "transform") {
        setWorkspaceTab("transform");
      }
    };

    window.addEventListener("refresh-favorites", handleFavsRefresh);
    window.addEventListener(
      "refresh-library-status",
      handleLibraryStatusRefresh,
    );
    window.addEventListener("load-template", handleLoadTemplate);
    window.addEventListener("open-upgrade-modal", handleOpenUpgradeModal);
    window.addEventListener("change-sidebar-tab", handleTabChange);

    return () => {
      window.removeEventListener("refresh-favorites", handleFavsRefresh);
      window.removeEventListener(
        "refresh-library-status",
        handleLibraryStatusRefresh,
      );
      window.removeEventListener("load-template", handleLoadTemplate);
      window.removeEventListener("open-upgrade-modal", handleOpenUpgradeModal);
      window.removeEventListener("change-sidebar-tab", handleTabChange);
    };
  }, []);

  // Listen for selection changes inside textareas for quick-add-to-dictionary tooltip
  useEffect(() => {
    const handleSelection = () => {
      if (typeof window === "undefined") return;
      if (showAddDictionaryModal || workspaceTab !== "transform") {
        setSelectedText("");
        setTooltipPos(null);
        return;
      }

      const activeEl = document.activeElement;

      if (activeEl && activeEl.tagName === "TEXTAREA") {
        const textarea = activeEl as HTMLTextAreaElement;
        // Ignore selections inside dialogs or modals
        if (
          textarea.closest("[role='dialog']") ||
          textarea.closest("[data-state]")
        ) {
          return;
        }

        const text = textarea.value
          .substring(textarea.selectionStart, textarea.selectionEnd)
          .trim();

        if (text && text.length > 0 && text.length <= 60) {
          setSelectedText(text);
          const caretCoords = getTextareaCaretCoordinates(
            textarea,
            textarea.selectionEnd,
          );
          const textareaRect = textarea.getBoundingClientRect();

          setTooltipPos({
            x: Math.min(
              textareaRect.right - 80,
              Math.max(textareaRect.left + 80, caretCoords.x),
            ),
            y: caretCoords.y + 28, // 28px below the selected text line to clear the selection highlight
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
  }, [showAddDictionaryModal, workspaceTab]);

  const handleQuickAddToDictionary = () => {
    // 1. Open the inline add dictionary modal
    setShowAddDictionaryModal(true);

    // 2. Clear tooltip position (this hides the tooltip button)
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

  const handleUpgradeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setUpgradeContext({
      error: "upgrade_prompt",
      limit: 0,
      tier: subscriptionTier as TierName,
      message:
        "Unlock premium tones, higher character limits, and unlimited daily transformations by upgrading your plan.",
    });
    setIsUpgradeOpen(true);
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

  const handleAddToLibrary = async (
    rawInput: string,
    generatedText: string,
    parentTone: string,
    subTone: string,
    messageId: string,
  ) => {
    setAddingLibraryId(messageId);
    try {
      const res = await fetch("/api/library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rawInput,
          generatedText,
          parentTone,
          subTone,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to add to library");
      }

      setLibraryOutputs((prev) => {
        const next = new Set(prev);
        next.add(generatedText);
        return next;
      });

      showToast("Added to Library! 📚", "success");
      invalidateLibraryCache();
      window.dispatchEvent(new CustomEvent("refresh-library"));
    } catch (err) {
      console.error(err);
      showToast("Failed to add to library.", "error");
    } finally {
      setAddingLibraryId(null);
    }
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
          invalidateFavoritesCache();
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
          invalidateFavoritesCache();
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
          invalidateSharesCache();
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

          const fullUrl = `${window.location.origin}/shared/${data.slug}`;
          await navigator.clipboard.writeText(fullUrl);
          invalidateSharesCache();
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
      const response = await fetch(`/api/transform?variation=true`, {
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

  const handleTransform = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedText = rawText.trim();
    if (!trimmedText) {
      setError("Please enter some text to transform.");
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

      // Step 2: Request streaming transformation from the edge API route
      const response = await fetch("/api/transform", {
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
          errText || "Error communicating with transformation engine.",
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
                  ? "⚠️ You have reached your daily limit for today!"
                  : `⚠️ Approaching daily limit: ${remaining} transformation${remaining === 1 ? "" : "s"} remaining today.`,
            },
          }),
        );
      }

      // Clear saved draft after successful transformation
      try {
        localStorage.removeItem("mms_draft");
      } catch {
        // Ignore
      }

      // Step 5: Refresh server components or redirect to load the true DB state
      if (!initialConversationId) {
        // First message of a new conversation: route to the chat page
        router.push(`/dashboard/thread/${activeId}`);
      } else {
        // Subsequent message: refresh server data to sync sidebar and page history
        router.refresh();
      }
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : String(err);
      setError(
        message || "An unexpected error occurred during transformation.",
      );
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
      <div className="w-full backdrop-blur-lg sticky top-0 z-20 py-1.5 px-2 sm:py-3 sm:px-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Left Side */}
        <div className="flex items-center justify-between lg:justify-start gap-2.5 sm:gap-3 flex-wrap lg:flex-1 min-w-0">
          {/* Top Parent Tone Selection Dropdown */}
          <div className="flex items-center gap-1.25">
            <span className="text-sm md:text-lg font-semibold font-heading text-foreground/80">
              Make Me Sound
            </span>
            <button
              type="button"
              onClick={() => setIsToneModalOpen(true)}
              className="curved-underline flex items-center gap-1.5 text-foreground font-heading font-semibold text-sm md:text-lg cursor-pointer select-none"
            >
              <span>{parentTone}</span>
              {(() => {
                const groupPreset = TONE_PRESETS.find(
                  (g) => g.group === parentTone,
                );
                const iconKey = groupPreset?.emoji?.toLowerCase() || "";
                const IconComponent = TONE_ICONS[iconKey];
                const iconColor =
                  TONE_ICON_COLORS[iconKey] || "text-muted-foreground";

                return (
                  <IconComponent
                    className={cn("w-4 h-4 shrink-0", iconColor)}
                  />
                );
              })()}
            </button>
          </div>
        </div>

        {/* Center: Tabs Switcher */}
        <div className="flex items-center bg-muted/60 dark:bg-muted/40 p-1 rounded-md border border-border/50 shrink-0 self-center shadow-lg">
          <button
            onClick={() => setWorkspaceTab("transform")}
            className={cn(
              "group flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-sm transition-all cursor-pointer",
              workspaceTab === "transform"
                ? "bg-background text-foreground shadow-neo-sm ring-1 ring-border"
                : "text-muted-foreground hover:text-primary hover:bg-muted/30",
            )}
          >
            <Sparkles
              className={cn(
                "w-3.5 h-3.5 transition-colors",
                workspaceTab === "transform"
                  ? "text-warning fill-warning"
                  : "text-muted-foreground group-hover:text-primary",
              )}
            />
            Transform
          </button>
          <button
            onClick={() => setWorkspaceTab("dictionary")}
            className={cn(
              "group flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-md transition-all cursor-pointer",
              workspaceTab === "dictionary"
                ? "bg-background text-foreground shadow-neo-sm ring-1 ring-border"
                : "text-muted-foreground hover:text-primary hover:bg-muted/30",
            )}
          >
            <BookOpen
              className={cn(
                "w-3.5 h-3.5 transition-colors",
                workspaceTab === "dictionary"
                  ? "text-warning"
                  : "text-muted-foreground group-hover:text-primary",
              )}
            />
            Dictionary
          </button>
          <button
            onClick={() => setWorkspaceTab("library")}
            className={cn(
              "group flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-md transition-all cursor-pointer",
              workspaceTab === "library"
                ? "bg-background text-foreground shadow-neo-sm ring-1 ring-border"
                : "text-muted-foreground hover:text-primary hover:bg-muted/30",
            )}
          >
            <Library
              className={cn(
                "w-3.5 h-3.5 transition-colors -mr-0.5",
                workspaceTab === "library"
                  ? "text-warning"
                  : "text-muted-foreground group-hover:text-primary",
              )}
            />
            Library
          </button>
        </div>

        {/* Right Side */}
        <div className="flex items-center justify-between lg:justify-end gap-2.5 sm:gap-4 flex-wrap lg:flex-1 min-w-0">
          <span
            className={cn(
              buttonVariants({ variant: "default" }),
              "rounded-sm font-bold px-4 text-[15.5px] tracking-tight select-none font-sans pointer-events-none shadow-sm hover:shadow-sm",
            )}
          >
            {subscriptionTier === "silver" && (
              <span>
                Silver plan ·{" "}
                <button
                  type="button"
                  onClick={handleUpgradeClick}
                  className="underline underline-offset-2 pointer-events-auto cursor-pointer transition-colors tracking-wider font-heading"
                >
                  Upgrade
                </button>
              </span>
            )}
            {subscriptionTier === "gold" && (
              <span>
                Gold plan ·{" "}
                <span className="underline underline-offset-2 pointer-events-auto">
                  Premium
                </span>
              </span>
            )}
            {subscriptionTier !== "silver" && subscriptionTier !== "gold" && (
              <span>
                Free plan ·{" "}
                <button
                  type="button"
                  onClick={handleUpgradeClick}
                  className="underline underline-offset-2 pointer-events-auto cursor-pointer transition-colors tracking-wider font-heading"
                >
                  Upgrade
                </button>
              </span>
            )}
          </span>

          <div className="flex items-center gap-2">
            {/* Keyboard Shortcuts Button */}
            <div className="relative group/tooltip">
              <Button
                variant="ghost"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent("toggle-shortcuts"))
                }
                className="w-9 h-9 p-0 text-muted-foreground hover:text-primary hover:bg-muted/10 hover:border-primary/20 dark:hover:bg-primary/10 dark:hover:border-primary/30 border border-border/80 rounded-xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer shadow-sm hover:shadow-neo shrink-0"
              >
                <CircleHelp className="w-4.5 h-4.5" />
              </Button>
              <div className="absolute top-full right-0 mt-2 px-2.5 py-1 bg-surface-3 text-foreground text-xs font-semibold rounded-lg shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-250 whitespace-nowrap z-50 pointer-events-none border border-border/40">
                Keyboard Shortcuts
              </div>
            </div>

            {/* Theme Toggle Button */}
            <div className="relative group/tooltip">
              <ThemeToggle className="w-9 h-9 p-0 text-muted-foreground hover:text-warning bg-transparent dark:bg-transparent hover:bg-muted/10 hover:border-warning/20 dark:border-border/80 dark:hover:text-warning dark:hover:bg-warning/10 dark:hover:border-warning/30 border border-border/80 rounded-xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer shadow-sm hover:shadow-neo shrink-0" />
              <div className="absolute top-full right-0 mt-2 px-2.5 py-1 bg-surface-3 text-foreground text-xs font-semibold rounded-lg shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-250 whitespace-nowrap z-50 pointer-events-none border border-border/40">
                Toggle Theme
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col justify-center min-h-0">
        {workspaceTab === "dictionary" ? (
          <div className="w-full px-6 py-8 flex-1 flex flex-col min-h-0">
            <DictionaryTab />
          </div>
        ) : workspaceTab === "library" ? (
          <div className="w-full px-6 py-8 flex-1 flex flex-col min-h-0">
            <LibraryTab />
          </div>
        ) : (
          <>
            {!hasMessages ? (
              !onboardingSeen ? (
                <OnboardingWelcome userName={userName} />
              ) : (
                <WorkspaceWelcome
                  userName={userName}
                  rawText={rawText}
                  setRawText={setRawText}
                  toneSetting={toneSetting}
                  setToneSetting={setToneSetting}
                  parentTone={parentTone}
                  setParentTone={handleParentToneChange}
                  totalConversations={totalConversations}
                  isStreaming={isStreaming}
                  isPending={isPending}
                  currentMaxChars={currentMaxChars}
                  onSubmit={handleTransform}
                  error={error}
                />
              )
            ) : (
              <MessageThread
                groupedMessages={groupedMessages}
                isStreaming={isStreaming}
                subscriptionTier={subscriptionTier}
                activeShares={activeShares}
                chosenVariations={chosenVariations}
                viewedVariations={viewedVariations}
                setViewedVariations={setViewedVariations}
                favoritedMessageIds={favoritedMessageIds}
                libraryMessageIds={libraryOutputs}
                copiedId={copiedId}
                isGeneratingMoreForId={isGeneratingMoreForId}
                generatingMoreStream={generatingMoreStream}
                streamingVariations={streamingVariations}
                rawText={rawText}
                toneSetting={toneSetting}
                error={error}
                bottomRef={bottomRef}
                handleRegenerate={handleRegenerate}
                handleGenerateMore={handleGenerateMore}
                handlePickVariation={handlePickVariation}
                handleToggleShare={handleToggleShare}
                handleToggleFavorite={handleToggleFavorite}
                handleCopy={handleCopy}
                handleAddToLibrary={handleAddToLibrary}
                addingLibraryId={addingLibraryId}
              />
            )}
          </>
        )}
      </div>

      {/* Floating Interactive Input Box (Only when message logs are present) */}
      {workspaceTab === "transform" && hasMessages && (
        <div className="sticky bottom-0 left-0 w-full bg-linear-to-t from-background via-background to-transparent pt-12 pb-6 px-4">
          <div className="max-w-3xl w-full mx-auto bg-card border border-border shadow-lg rounded-2xl p-6 transition-all duration-300 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/20">
            <WorkspaceInputForm
              onSubmit={handleTransform}
              rawText={rawText}
              setRawText={setRawText}
              toneSetting={toneSetting}
              setToneSetting={setToneSetting}
              parentTone={parentTone}
              isStreaming={isStreaming}
              isPending={isPending}
              currentMaxChars={currentMaxChars}
            />
          </div>
        </div>
      )}

      <UpgradeModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        context={upgradeContext}
      />

      <ToneModal
        isOpen={isToneModalOpen}
        onOpenChange={setIsToneModalOpen}
        parentTone={parentTone}
        onSelectTone={handleParentToneChange}
      />

      <AddDictionaryModal
        isOpen={showAddDictionaryModal}
        onOpenChange={(open) => {
          setShowAddDictionaryModal(open);
          if (!open) {
            setSelectedText("");
          }
        }}
        initialWord={selectedText}
      />
      {showConfetti && <Confetti />}

      {/* Floating Quick-Add Tooltip (only active on Transform tab) */}
      {workspaceTab === "transform" && tooltipPos && selectedText && (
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
            className="flex items-center gap-1.5 px-2.5 bg-surface-3 text-foreground py-1 text-sm border border-border/70 font-medium rounded-md shadow-md cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 select-none"
          >
            <span>Add to Dictionary</span>
          </button>
        </div>
      )}
    </div>
  );
}
