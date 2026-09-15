"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  Plus as PlusIcon,
  Mic,
  Loader2,
  ChevronDown,
  SendHorizonal,
  AudioWaveform,
  Square,
  CircleCheckBig,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { TONE_PRESETS } from "@/lib/config/tones";
import { cn } from "@/lib/utils";
import { useSpeechToText } from "@/hooks/use-speech-to-text";
import { useToast } from "@/components/ui/toast";
import { InsertTextConfirmModal } from "../modals/workspace-modals";

interface WorkspaceInputFormProps {
  onSubmit: (e: React.SyntheticEvent) => void;
  rawText: string;
  setRawText: (text: string) => void;
  toneSetting: string;
  setToneSetting: (tone: string) => void;
  parentTone: string;
  isStreaming: boolean;
  isPending: boolean;
  currentMaxChars: number;
  textareaClassName?: string;
}

export function WorkspaceInputForm({
  onSubmit,
  rawText,
  setRawText,
  toneSetting,
  setToneSetting,
  parentTone,
  isStreaming,
  isPending,
  currentMaxChars,
  textareaClassName,
}: WorkspaceInputFormProps) {
  const { showToast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // File upload / extraction states
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [pendingText, setPendingText] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [isMac, setIsMac] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const ua = navigator.userAgent || "";
      const platform =
        (navigator as { userAgentData?: { platform?: string } }).userAgentData
          ?.platform || "";
      setIsMac(
        /Macintosh|Mac OS X|iPhone|iPad|iPod/i.test(ua) ||
          /mac/i.test(platform),
      );
    }
  }, []);

  // Speech to Text state
  const [recordingMode, setRecordingMode] = useState<
    "dictate" | "append" | null
  >(null);
  const recordingModeRef = useRef<"dictate" | "append" | null>(null);
  const initialTextRef = useRef<string>("");

  // Fn key hold-to-dictate state
  const [isHoldingFn, setIsHoldingFn] = useState(false);
  const isHoldingFnRef = useRef(false);
  const isRecordingRef = useRef(false);
  const rawTextRef = useRef(rawText);
  rawTextRef.current = rawText;

  const setMode = (mode: "dictate" | "append" | null) => {
    setRecordingMode(mode);
    recordingModeRef.current = mode;
  };

  // Callback when transcript changes (real-time streaming)
  const handleTranscriptChange = useCallback(
    (text: string) => {
      if (!text) return;
      const mode = recordingModeRef.current;
      if (mode === "append" && initialTextRef.current.trim().length > 0) {
        const prefix = initialTextRef.current.trim();
        const space = prefix.endsWith(" ") ? "" : " ";
        setRawText(prefix + space + text);
      } else {
        setRawText(text);
      }
    },
    [setRawText],
  );

  // Callback when recording ends and final transcript is ready
  const handleFinalTranscript = useCallback(
    (text: string) => {
      const trimmed = (text || "").trim();
      if (!trimmed) {
        setMode(null);
        isHoldingFnRef.current = false;
        setIsHoldingFn(false);
        return;
      }
      const mode = recordingModeRef.current;
      if (mode === "append" && initialTextRef.current.trim().length > 0) {
        const prefix = initialTextRef.current.trim();
        const space = prefix.endsWith(" ") ? "" : " ";
        setRawText(prefix + space + trimmed);
      } else {
        setRawText(trimmed);
      }
      setMode(null);
      isHoldingFnRef.current = false;
      setIsHoldingFn(false);
    },
    [setRawText],
  );

  const {
    isRecording,
    isTranscribing,
    elapsedSeconds,
    error: speechError,
    notice: speechNotice,
    startRecording,
    stopRecording,
    cancelRecording,
  } = useSpeechToText({
    onTranscriptChange: handleTranscriptChange,
    onFinalTranscript: handleFinalTranscript,
  });

  // Keep isRecordingRef in sync
  useEffect(() => {
    isRecordingRef.current = isRecording;
  }, [isRecording]);

  const startFnDictation = useCallback(() => {
    if (isStreaming || isPending || isTranscribing) return;
    if (isRecordingRef.current) return;

    isHoldingFnRef.current = true;
    setIsHoldingFn(true);

    const mode: "dictate" | "append" =
      rawTextRef.current.trim().length > 0 ? "append" : "dictate";
    setMode(mode);
    initialTextRef.current = rawTextRef.current;
    startRecording();
  }, [isStreaming, isPending, isTranscribing, startRecording]);

  const stopFnDictation = useCallback(() => {
    isHoldingFnRef.current = false;
    setIsHoldingFn(false);
    stopRecording();
  }, [stopRecording]);

  const cancelFnDictation = useCallback(() => {
    isHoldingFnRef.current = false;
    setIsHoldingFn(false);
    cancelRecording();
  }, [cancelRecording]);

  // Listen for global custom events from KeyboardShortcuts
  useEffect(() => {
    const handleStart = () => {
      startFnDictation();
    };
    const handleStop = () => {
      stopFnDictation();
    };
    const handleCancel = () => {
      cancelFnDictation();
    };

    window.addEventListener("start-dictation", handleStart);
    window.addEventListener("stop-dictation", handleStop);
    window.addEventListener("cancel-dictation", handleCancel);

    return () => {
      window.removeEventListener("start-dictation", handleStart);
      window.removeEventListener("stop-dictation", handleStop);
      window.removeEventListener("cancel-dictation", handleCancel);
    };
  }, [startFnDictation, stopFnDictation, cancelFnDictation]);

  // Watch for speech errors
  useEffect(() => {
    if (speechError) {
      showToast(speechError, "error");
      setMode(null);
      isHoldingFnRef.current = false;
      setIsHoldingFn(false);
    }
  }, [speechError, showToast]);

  // Watch for speech notices (e.g. 30s silence auto-stop or max limit)
  useEffect(() => {
    if (speechNotice) {
      showToast(speechNotice, "info");
    }
  }, [speechNotice, showToast]);

  // Handle click outside Tone dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // File picker upload handlers
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset value so user can upload the same file again
    e.target.value = "";

    setIsExtracting(true);
    try {
      let text = "";
      const isTxt = file.type === "text/plain" || file.name.endsWith(".txt");

      if (isTxt) {
        // Read text file client-side
        text = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (event) =>
            resolve((event.target?.result as string) || "");
          reader.onerror = (err) => reject(err);
          reader.readAsText(file);
        });

        text = text
          .replace(/[^\S\n]+/g, " ")
          .replace(/\n{3,}/g, "\n\n")
          .trim();

        if (!text) {
          showToast("The selected text file is empty.", "warning");
          return;
        }

        if (text.length > currentMaxChars) {
          text = text.substring(0, currentMaxChars);
          showToast(
            `Text from "${file.name}" was truncated to match your tier's character limit.`,
            "warning",
          );
        }
      } else {
        // Send server-side for .pdf, .docx, and images
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/extract-text", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const errJson = await res.json();
          throw new Error(errJson.error || "Failed to extract text from file.");
        }

        const result = await res.json();
        text = result.text || "";

        if (result.truncated) {
          showToast(
            `Text from "${file.name}" was truncated to match your tier's character limit.`,
            "warning",
          );
        }
      }

      if (rawText.trim().length > 0) {
        setPendingText(text);
        setShowConfirmModal(true);
      } else {
        setRawText(text);
        showToast(
          `Successfully extracted text from "${file.name}".`,
          "success",
        );
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to process file.";
      console.error("File extraction error:", err);
      showToast(errorMessage, "error");
    } finally {
      setIsExtracting(false);
    }
  };

  // Pointer events for click-to-toggle vs hold-to-record
  const pointerDownTimeRef = useRef<number>(0);
  const isHoldingRef = useRef<boolean>(false);
  const holdTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handlePointerDown = (
    e: React.PointerEvent,
    mode: "dictate" | "append",
  ) => {
    if (e.button !== 0) return; // Only trigger for left clicks/taps

    pointerDownTimeRef.current = Date.now();
    isHoldingRef.current = false;

    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
    }

    holdTimeoutRef.current = setTimeout(() => {
      isHoldingRef.current = true;
      if (!isRecording) {
        setMode(mode);
        initialTextRef.current = rawText;
        startRecording();
      }
    }, 300);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (holdTimeoutRef.current) {
      clearTimeout(holdTimeoutRef.current);
      holdTimeoutRef.current = null;
    }

    const pressDuration = Date.now() - pointerDownTimeRef.current;

    if (pressDuration < 300) {
      // Short press: Toggle behavior
      if (isRecording) {
        stopRecording();
      } else {
        // Toggle start
        const mode = e.currentTarget.getAttribute("data-mode") as
          | "dictate"
          | "append";
        if (mode) {
          setMode(mode);
          initialTextRef.current = rawText;
          startRecording();
        }
      }
    } else {
      // Long press: Hold released
      if (isRecording && isHoldingRef.current) {
        stopRecording();
      }
    }
    isHoldingRef.current = false;
  };

  const handlePointerLeave = () => {
    if (isHoldingRef.current) {
      if (holdTimeoutRef.current) {
        clearTimeout(holdTimeoutRef.current);
        holdTimeoutRef.current = null;
      }
      if (isRecording) {
        stopRecording();
      }
      isHoldingRef.current = false;
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <form onSubmit={onSubmit}>
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept=".txt,.pdf,.docx,.png,.jpg,.jpeg,.webp"
        onChange={handleFileChange}
      />

      {/* Textarea wrapped in glowing box when recording */}
      <div
        className={cn(
          "rounded-lg transition-all duration-350 ease-out",
          isRecording &&
            "ring-2 ring-rose-500/30 p-2.5 -mt-2.5 -mx-2.5 bg-rose-500/5 shadow-[0_0_15px_rgba(239,68,68,0.15)]",
        )}
      >
        <Textarea
          required
          disabled={isStreaming || isPending || isRecording || isTranscribing}
          placeholder="Dictate, type or paste content you want to improve..."
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              onSubmit(e);
            }
          }}
          className={cn(
            "w-full text-base md:text-lg bg-transparent dark:bg-transparent border-0 p-0 focus-visible:ring-0 focus-visible:border-transparent leading-tight text-foreground min-h-25 max-h-50 resize-none",
            textareaClassName,
          )}
        />
      </div>

      <div className="flex items-center justify-between gap-4 mt-2.5">
        {/* Left: Input Helpers [attachment/volume] & Character Count */}
        <div className="flex items-center gap-2 select-none">
          {/* Attachment button */}
          <div className="relative group/tooltip">
            <Button
              type="button"
              disabled={isStreaming || isPending || isExtracting || isRecording}
              variant="outline"
              size="icon-sm"
              className="rounded-full cursor-pointer shrink-0 hover:scale-105 active:scale-95 transition-all duration-200"
              onClick={handleUploadClick}
            >
              {isExtracting ? (
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
              ) : (
                <PlusIcon className="w-4 h-4" />
              )}
            </Button>
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 bg-surface-3 text-foreground text-sm font-medium rounded-md shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none">
              Upload File
            </div>
          </div>

          {rawText.length > 0 && (
            <span
              className={cn(
                "text-xs font-body font-semibold ml-2 leading-none",
                rawText.length > currentMaxChars
                  ? "text-rose-500 font-extrabold animate-pulse"
                  : rawText.length > currentMaxChars * 0.8
                    ? "text-warning"
                    : "text-muted-foreground",
              )}
            >
              {rawText.length} / {currentMaxChars}
            </span>
          )}
        </div>

        {/* Right: Actions [save, submit] */}
        <div className="flex items-center gap-2">
          {/* Tone Selector Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              disabled={
                isStreaming || isPending || isRecording || isTranscribing
              }
              onClick={() => setIsOpen((prev) => !prev)}
              className={cn(
                "flex items-center justify-between gap-2 appearance-none px-4 border border-border/70 bg-transparent text-foreground font-medium text-sm py-1.5 rounded-lg transition-all focus:bg-transparent cursor-pointer shadow-none disabled:opacity-50",
                isOpen && "border-border/60 relative z-50",
              )}
            >
              <span className="cursor-pointer tracking-wide">
                {TONE_PRESETS.find((g) => g.group === parentTone)?.options.find(
                  (opt) => opt.value === toneSetting,
                )?.label || toneSetting}
              </span>
              <ChevronDown
                className="w-3.5 h-3.5 text-muted-foreground transition-transform duration-200"
                style={{ transform: isOpen ? "rotate(180deg)" : "none" }}
              />
            </button>

            {isOpen && (
              <div className="absolute bottom-full mb-2 right-0 min-w-55 bg-background backdrop-blur-xl border border-border shadow-lg shadow-primary/5 rounded-lg p-1.5 pt-2.5 animate-in fade-in zoom-in-95 duration-200 select-none">
                <div className="text-xs text-muted-foreground/80 font-medium px-2.5 pb-0.75">
                  Select Style
                </div>
                {TONE_PRESETS.find((g) => g.group === parentTone)?.options.map(
                  (opt) => {
                    const isSelected = opt.value === toneSetting;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setToneSetting(opt.value);
                          setIsOpen(false);
                        }}
                        className={cn(
                          "w-full text-left px-2.5 py-1.5 text-sm transition-all rounded-sm cursor-pointer flex items-center justify-between gap-2 mt-0.75",
                          isSelected
                            ? "bg-primary/10 text-primary font-semibold"
                            : "text-foreground/80 hover:bg-muted hover:text-foreground font-medium",
                        )}
                      >
                        <span className="truncate">{opt.label}</span>
                        {isSelected && (
                          <CircleCheckBig className="w-4 h-4 text-primary shrink-0" />
                        )}
                      </button>
                    );
                  },
                )}
              </div>
            )}
          </div>

          {/* Press to Record Button (only when Send button is showing, i.e., rawText.trim() is true) */}
          {rawText.trim().length > 0 && (
            <div className="flex items-center gap-1.5">
              {isRecording && recordingMode === "append" && (
                <span className="text-xs font-sans font-bold text-rose-500 animate-pulse shrink-0 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                  {formatTime(elapsedSeconds)}
                </span>
              )}
              <div className="relative group/tooltip">
                <Button
                  type="button"
                  data-mode="append"
                  disabled={
                    isStreaming ||
                    isPending ||
                    (isRecording && recordingMode !== "append")
                  }
                  variant={
                    isRecording && recordingMode === "append"
                      ? "default"
                      : "ghost"
                  }
                  size="icon-sm"
                  className={cn(
                    "cursor-pointer rounded-full shrink-0 hover:scale-105 active:scale-95 transition-all duration-200",
                    isRecording && recordingMode === "append"
                      ? "bg-rose-600 hover:bg-rose-700 text-white animate-pulse shadow-md shadow-rose-500/20 border-rose-500"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  onPointerDown={(e) => handlePointerDown(e, "append")}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerLeave}
                  onClick={(e) => {
                    // Prevent standard click behavior as pointers handle start/stop toggle
                    e.preventDefault();
                  }}
                >
                  {isTranscribing && recordingMode === "append" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : isRecording && recordingMode === "append" ? (
                    <Square className="w-3 h-3 fill-current text-rose-600 dark:text-rose-400" />
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </Button>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 bg-surface-3 text-foreground text-sm font-medium rounded-md shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none">
                  {isRecording && recordingMode === "append"
                    ? "Stop Recording"
                    : "Press or hold to record"}
                </div>
              </div>
            </div>
          )}

          {/* Primary submit / voice mode button & Fn dictation pill */}
          <div className="flex items-center gap-1.5">
            {/* Fn Hold-to-Dictate Option Button */}
            <div className="relative group/tooltip">
              <button
                type="button"
                disabled={isStreaming || isPending}
                onPointerDown={(e) => {
                  if (e.button === 0 && !isRecording && !isTranscribing) {
                    startFnDictation();
                  }
                }}
                onPointerUp={() => {
                  if (isHoldingFnRef.current || isRecording) {
                    stopFnDictation();
                  }
                }}
                onPointerLeave={() => {
                  if (isHoldingFnRef.current) {
                    stopFnDictation();
                  }
                }}
                className={cn(
                  "h-8 px-2.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all duration-200 select-none cursor-pointer border",
                  isRecording && isHoldingFn
                    ? "bg-rose-500/15 border-rose-500/40 text-rose-600 dark:text-rose-400 animate-pulse shadow-xs shadow-rose-500/20"
                    : isTranscribing
                      ? "bg-primary/10 border-primary/30 text-primary animate-pulse shadow-xs shadow-primary/20"
                      : "bg-muted/40 hover:bg-muted/80 border-border/70 text-muted-foreground hover:text-foreground shadow-2xs",
                )}
              >
                {isRecording && isHoldingFn ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                    <span className="font-semibold text-[11px] text-rose-600 dark:text-rose-400">
                      Dictating...
                    </span>
                    <span className="font-mono text-[10.5px] opacity-85">
                      {formatTime(elapsedSeconds)}
                    </span>
                  </>
                ) : isTranscribing ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin text-primary" />
                    <span className="font-semibold text-[11px] text-primary">
                      Transcribing...
                    </span>
                  </>
                ) : (
                  <>
                    {isMac ? (
                      <>
                        <kbd className="px-1.5 py-0.5 font-mono text-[10.5px] font-bold bg-background border border-border/80 rounded text-foreground shadow-2xs">
                          fn
                        </kbd>
                        <span className="text-[10px] text-muted-foreground/60 font-semibold">
                          or
                        </span>
                        <kbd className="px-1.5 py-0.5 font-mono text-[10.5px] font-bold bg-background border border-border/80 rounded text-foreground shadow-2xs">
                          ⌥
                        </kbd>
                      </>
                    ) : (
                      <>
                        <kbd className="px-1.5 py-0.5 font-mono text-[10.5px] font-bold bg-background border border-border/80 rounded text-foreground shadow-2xs">
                          Alt
                        </kbd>
                        <span className="text-[10px] text-muted-foreground/60 font-semibold">
                          or
                        </span>
                        <kbd className="px-1.5 py-0.5 font-mono text-[10.5px] font-bold bg-background border border-border/80 rounded text-foreground shadow-2xs">
                          Fn
                        </kbd>
                      </>
                    )}
                    <span className="hidden sm:inline text-[11.5px] font-medium">
                      Hold to dictate
                    </span>
                  </>
                )}
              </button>
              <div className="absolute bottom-full right-0 mb-2 px-2.5 py-1 bg-surface-3 text-foreground text-xs font-medium rounded-md shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none">
                {isRecording && isHoldingFn
                  ? "Release key or button to stop & transcribe"
                  : isTranscribing
                    ? "Transcribing audio..."
                    : isMac
                      ? "Hold fn or ⌥ Option on keyboard (or this button) to dictate"
                      : "Hold Alt or Fn on keyboard (or this button) to dictate"}
              </div>
            </div>

            {isRecording && recordingMode === "dictate" && !isHoldingFn && (
              <span className="text-xs font-sans font-bold text-rose-500 animate-pulse shrink-0 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                {formatTime(elapsedSeconds)}
              </span>
            )}
            <div className="relative group/tooltip">
              <Button
                type={rawText.trim() && !isRecording ? "submit" : "button"}
                data-mode="dictate"
                disabled={
                  isStreaming ||
                  isPending ||
                  (rawText.trim().length > 0 &&
                    !isRecording &&
                    rawText.length > currentMaxChars) ||
                  (isRecording && recordingMode !== "dictate")
                }
                variant="default"
                size="icon-sm"
                className={cn(
                  "cursor-pointer rounded-full shrink-0 hover:scale-105 active:scale-95 transition-all duration-200",
                  isRecording &&
                    recordingMode === "dictate" &&
                    "bg-rose-600 hover:bg-rose-700 text-white animate-pulse shadow-md shadow-rose-500/20 border-rose-500",
                )}
                title={
                  isRecording && recordingMode === "dictate"
                    ? "Stop Recording"
                    : rawText.trim()
                      ? "Send"
                      : isMac
                        ? "Use Voice Mode (or hold fn / ⌥)"
                        : "Use Voice Mode (or hold Alt / Fn)"
                }
                onPointerDown={(e) => {
                  if (
                    !rawText.trim() ||
                    (isRecording && recordingMode === "dictate")
                  ) {
                    handlePointerDown(e, "dictate");
                  }
                }}
                onPointerUp={(e) => {
                  if (
                    !rawText.trim() ||
                    (isRecording && recordingMode === "dictate")
                  ) {
                    handlePointerUp(e);
                  }
                }}
                onPointerLeave={() => {
                  if (
                    !rawText.trim() ||
                    (isRecording && recordingMode === "dictate")
                  ) {
                    handlePointerLeave();
                  }
                }}
                onClick={(e) => {
                  if (
                    !rawText.trim() ||
                    (isRecording && recordingMode === "dictate")
                  ) {
                    e.preventDefault();
                  }
                }}
              >
                {isStreaming || isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isTranscribing && recordingMode === "dictate" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isRecording && recordingMode === "dictate" ? (
                  <Square className="w-3.5 h-3.5 fill-current" />
                ) : rawText.trim() ? (
                  <SendHorizonal className="w-3.5 h-3.5" />
                ) : (
                  <AudioWaveform className="w-4 h-4" />
                )}
              </Button>
              <div className="absolute bottom-full right-0 mb-2 px-2.5 py-1 bg-surface-3 text-foreground text-sm font-medium rounded-md shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none">
                {isRecording && recordingMode === "dictate"
                  ? "Stop Recording"
                  : rawText.trim()
                    ? "Send (Ctrl + Enter)"
                    : "Click to use Voice Mode"}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for replace/append */}
      <InsertTextConfirmModal
        isOpen={showConfirmModal}
        onOpenChange={setShowConfirmModal}
        pendingText={pendingText}
        setPendingText={setPendingText}
        rawText={rawText}
        setRawText={setRawText}
        currentMaxChars={currentMaxChars}
      />
    </form>
  );
}
