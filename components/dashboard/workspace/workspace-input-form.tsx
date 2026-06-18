"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  Plus as PlusIcon,
  Save,
  Mic,
  Loader2,
  ChevronDown,
  Check,
  SendHorizonal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { TONE_PRESETS } from "@/lib/config/tones";
import { cn } from "@/lib/utils";
import { useSpeechToText } from "@/hooks/use-speech-to-text";
import { useToast } from "@/components/ui/toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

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
  onSaveTemplateClick: () => void;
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
  onSaveTemplateClick,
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

  // Speech to Text state
  const [recordingMode, setRecordingMode] = useState<
    "dictate" | "append" | null
  >(null);
  const recordingModeRef = useRef<"dictate" | "append" | null>(null);
  const initialTextRef = useRef<string>("");

  const setMode = (mode: "dictate" | "append" | null) => {
    setRecordingMode(mode);
    recordingModeRef.current = mode;
  };

  // Callback when transcript changes (real-time for Web Speech API)
  const handleTranscriptChange = useCallback(
    (text: string) => {
      const mode = recordingModeRef.current;
      if (mode === "dictate") {
        setRawText(text);
      } else if (mode === "append") {
        const space = initialTextRef.current ? " " : "";
        setRawText(initialTextRef.current + space + text);
      }
    },
    [setRawText],
  );

  // Callback when recording ends and final transcript is ready
  const handleFinalTranscript = useCallback(
    (text: string) => {
      const mode = recordingModeRef.current;
      if (mode === "dictate") {
        setRawText(text);
      } else if (mode === "append") {
        const space = initialTextRef.current ? " " : "";
        setRawText(initialTextRef.current + space + text);
      }
      setMode(null);
    },
    [setRawText],
  );

  const {
    isRecording,
    isTranscribing,
    elapsedSeconds,
    error: speechError,
    startRecording,
    stopRecording,
  } = useSpeechToText({
    onTranscriptChange: handleTranscriptChange,
    onFinalTranscript: handleFinalTranscript,
  });

  // Watch for speech errors
  useEffect(() => {
    if (speechError) {
      showToast(speechError, "error");
      setMode(null);
    }
  }, [speechError, showToast]);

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
    <form onSubmit={onSubmit} className="space-y-3">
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
          "rounded-xl transition-all duration-350 ease-out",
          isRecording &&
            "ring-2 ring-rose-500/30 p-2.5 -m-2.5 bg-rose-500/5 shadow-[0_0_15px_rgba(239,68,68,0.15)]",
        )}
      >
        <Textarea
          required
          disabled={isStreaming || isPending || isRecording || isTranscribing}
          placeholder="Type or paste content you want to transform or improve..."
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              onSubmit(e);
            }
          }}
          className={cn(
            "w-full text-base md:text-lg border-0 bg-transparent p-0 focus-visible:ring-0 focus-visible:border-transparent leading-tight text-foreground min-h-[75px] max-h-[200px] resize-none",
            textareaClassName,
          )}
        />
      </div>

      <div className="flex items-center justify-between gap-4">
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
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 bg-zinc-900 dark:bg-zinc-800 text-white text-sm font-medium rounded-md shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none">
              Upload File
            </div>
          </div>

          {rawText.length > 0 && (
            <span
              className={cn(
                "text-xs font-body font-semibold ml-2",
                rawText.length > currentMaxChars
                  ? "text-rose-500 font-extrabold animate-pulse"
                  : rawText.length > currentMaxChars * 0.8
                    ? "text-amber-500"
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
              <div className="absolute bottom-full mb-2 right-0 min-w-[220px] bg-background backdrop-blur-xl border border-border shadow-2xl rounded-lg p-1.5 pt-2.5 z-50 animate-in fade-in zoom-in-95 duration-200 select-none">
                <div className="text-xs text-muted-foreground/80 font-medium px-2.5 pb-1">
                  Select Tone Style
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
                          "w-full text-left px-2.5 py-1.75 text-sm transition-all rounded-md cursor-pointer flex items-center justify-between gap-2 mt-0.5",
                          isSelected
                            ? "bg-primary/10 text-primary font-semibold"
                            : "text-foreground/80 hover:bg-muted hover:text-foreground font-medium",
                        )}
                      >
                        <span className="truncate">{opt.label}</span>
                        {isSelected && (
                          <Check className="w-4 h-4 text-primary shrink-0" />
                        )}
                      </button>
                    );
                  },
                )}
              </div>
            )}
          </div>

          {/* Save Template Button */}
          {rawText.trim().length > 0 && !isRecording && !isTranscribing && (
            <div className="relative group/tooltip">
              <Button
                type="button"
                onClick={onSaveTemplateClick}
                variant="ghost"
                size="icon-sm"
                className="cursor-pointer text-muted-foreground hover:text-foreground rounded-lg hover:scale-105 active:scale-95 transition-all duration-200"
                title="Save as Template"
              >
                <Save className="w-4 h-4" />
              </Button>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 bg-zinc-900 dark:bg-zinc-800 text-white text-sm font-medium rounded-md shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none">
                Save as Template
              </div>
            </div>
          )}

          {/* Press to Record Button (only when Send button is showing, i.e., rawText.trim() is true) */}
          {rawText.trim().length > 0 && (
            <div className="flex items-center gap-1.5">
              {isRecording && recordingMode === "append" && (
                <span className="text-xs font-mono font-bold text-rose-500 animate-pulse shrink-0 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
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
                  title="Press or hold to record"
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
                  ) : (
                    <Mic className="w-4 h-4" />
                  )}
                </Button>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-1 bg-zinc-900 dark:bg-zinc-800 text-white text-sm font-medium rounded-md shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none">
                  {isRecording && recordingMode === "append"
                    ? "Stop Recording"
                    : "Press or hold to record"}
                </div>
              </div>
            </div>
          )}

          {/* Primary submit / voice mode button */}
          <div className="flex items-center gap-1.5">
            {isRecording && recordingMode === "dictate" && (
              <span className="text-xs font-mono font-bold text-rose-500 animate-pulse shrink-0 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
                {formatTime(elapsedSeconds)}
              </span>
            )}
            <div className="relative group/tooltip">
              <Button
                type={rawText.trim() ? "submit" : "button"}
                data-mode="dictate"
                disabled={
                  isStreaming ||
                  isPending ||
                  (rawText.trim().length > 0 &&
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
                title={rawText.trim() ? "Send" : "Use Voice Mode"}
                onPointerDown={(e) => {
                  if (!rawText.trim()) {
                    handlePointerDown(e, "dictate");
                  }
                }}
                onPointerUp={(e) => {
                  if (!rawText.trim()) {
                    handlePointerUp(e);
                  }
                }}
                onPointerLeave={() => {
                  if (!rawText.trim()) {
                    handlePointerLeave();
                  }
                }}
                onClick={(e) => {
                  if (!rawText.trim()) {
                    e.preventDefault();
                  }
                }}
              >
                {isStreaming || isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : isTranscribing && recordingMode === "dictate" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : rawText.trim() ? (
                  <SendHorizonal className="w-3.5 h-3.5" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </Button>
              <div className="absolute bottom-full right-0 mb-2 px-2.5 py-1 bg-zinc-900 dark:bg-zinc-800 text-white text-sm font-medium rounded-md shadow-md opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 whitespace-nowrap z-50 pointer-events-none">
                {rawText.trim()
                  ? "Send (Ctrl + Enter)"
                  : isRecording && recordingMode === "dictate"
                    ? "Stop Recording"
                    : "Use Voice Mode"}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal for replace/append */}
      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent className="sm:max-w-md p-6 bg-card border-2 border-border shadow-neo-lg rounded-xl">
          <DialogHeader className="items-center text-center">
            <DialogTitle className="text-xl font-black">
              Insert Extracted Text?
            </DialogTitle>
            <DialogDescription className="text-xs">
              You already have text in the workspace. Would you like to append
              the new text or replace your current content?
            </DialogDescription>
          </DialogHeader>

          <div className="mt-6 flex flex-col gap-3">
            <Button
              type="button"
              onClick={() => {
                if (pendingText) {
                  setRawText(pendingText);
                  showToast("Content replaced with extracted text.", "success");
                }
                setShowConfirmModal(false);
                setPendingText(null);
              }}
              variant="default"
              className="w-full font-bold"
            >
              Replace Current Text
            </Button>
            <Button
              type="button"
              onClick={() => {
                if (pendingText) {
                  const space = rawText.trim() ? "\n\n" : "";
                  const combined = rawText + space + pendingText;

                  if (combined.length > currentMaxChars) {
                    setRawText(combined.substring(0, currentMaxChars));
                    showToast(
                      "Combined text exceeded character limit and was truncated.",
                      "warning",
                    );
                  } else {
                    setRawText(combined);
                    showToast(
                      "Extracted text appended to current content.",
                      "success",
                    );
                  }
                }
                setShowConfirmModal(false);
                setPendingText(null);
              }}
              variant="secondary"
              className="w-full font-bold"
            >
              Append below
            </Button>
            <Button
              type="button"
              onClick={() => {
                setShowConfirmModal(false);
                setPendingText(null);
              }}
              variant="outline"
              className="w-full font-bold"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </form>
  );
}
