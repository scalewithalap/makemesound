"use client";

import React from "react";
import {
  RotateCcw,
  Loader2,
  Check,
  Share2,
  Heart,
  Copy,
  Plus as PlusIcon,
  AlertCircle,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TONE_PRESETS } from "@/lib/config/tones";
import { type TierName } from "@/lib/config/tier-limits";
import { type Message } from ".";

interface GroupedMessage {
  parent: Message;
  variations: Message[];
}

interface MessageThreadProps {
  groupedMessages: GroupedMessage[];
  isStreaming: boolean;
  subscriptionTier?: string;
  activeShares: Record<string, string>;
  chosenVariations: Record<string, string>;
  viewedVariations: Record<string, string>;
  setViewedVariations: React.Dispatch<
    React.SetStateAction<Record<string, string>>
  >;
  favoritedMessageIds: Set<string>;
  libraryMessageIds: Set<string>;
  copiedId: string | null;
  isGeneratingMoreForId: string | null;
  generatingMoreStream: string;
  streamingVariations: string[];
  rawText: string;
  toneSetting: string;
  error: string | null;
  bottomRef: React.RefObject<HTMLDivElement | null>;
  handleRegenerate: (msg: Message) => void;
  handleGenerateMore: (parent: Message, variations: Message[]) => void;
  handlePickVariation: (parentId: string, msgId: string) => void;
  handleToggleShare: (msgId: string) => void;
  handleToggleFavorite: (msgId: string, isFav: boolean) => void;
  handleCopy: (text: string, id: string) => void;
  handleAddToLibrary: (
    rawInput: string,
    generatedText: string,
    parentTone: string,
    subTone: string,
    messageId: string,
  ) => void;
  addingLibraryId: string | null;
}

export function MessageThread({
  groupedMessages,
  isStreaming,
  subscriptionTier,
  activeShares,
  chosenVariations,
  viewedVariations,
  setViewedVariations,
  favoritedMessageIds,
  libraryMessageIds,
  copiedId,
  isGeneratingMoreForId,
  generatingMoreStream,
  streamingVariations,
  rawText,
  toneSetting,
  error,
  bottomRef,
  handleRegenerate,
  handleGenerateMore,
  handlePickVariation,
  handleToggleShare,
  handleToggleFavorite,
  handleCopy,
  handleAddToLibrary,
  addingLibraryId,
}: MessageThreadProps) {
  const getToneLabel = (val: string) => {
    for (const group of TONE_PRESETS) {
      const option = group.options.find((o) => o.value === val.toLowerCase());
      if (option) return option.label;
    }
    return val;
  };

  const getParentTone = (val: string) => {
    for (const group of TONE_PRESETS) {
      if (group.options.some((o) => o.value === val.toLowerCase())) {
        return group.group;
      }
    }
    return "Professional";
  };

  return (
    <div className="flex-1 w-full mx-auto px-4 sm:px-6 py-6 space-y-10 pb-40 max-w-3xl">
      <div className="space-y-14">
        {groupedMessages.map((group) => {
          const { parent, variations } = group;
          const isParentGenerating = isGeneratingMoreForId === parent.id;
          const normalizedTier = (subscriptionTier?.toLowerCase() ||
            "free") as TierName;
          const isPaid =
            normalizedTier === "silver" || normalizedTier === "gold";

          const showGenerateMore =
            isPaid && (normalizedTier === "gold" || variations.length < 3);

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
              className="space-y-5 group/item max-w-2xl mx-auto w-full"
            >
              {/* Raw Input (From User) */}
              <div className="flex items-start justify-between gap-4 bg-muted/30 dark:bg-card/30 border border-border/30 p-5 rounded-2xl max-w-xl ml-auto shadow-sm transition-all duration-300">
                <div className="space-y-1">
                  <span className="text-[11px] font-black text-muted-foreground uppercase tracking-wider block">
                    Raw Input
                  </span>
                  <p className="text-foreground text-[15px] leading-[1.7] font-semibold whitespace-pre-wrap">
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
                    disabled={isGeneratingMoreForId !== null || isStreaming}
                    onClick={() => handleGenerateMore(parent, variations)}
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
              <div className="relative h-[280px] sm:h-[240px] w-full">
                {deckVariations.map((v, vIndex) => {
                  const isChosen = chosenVariations[parent.id] === v.id;
                  const isShared = !!activeShares[v.id];
                  const isActive = v.id === activeVarId;
                  const isVGenerating = v.id === "temp-generating";

                  // Relative offset for 3D stack
                  const offsetIdx = isActive
                    ? 0
                    : (vIndex - activeVarIndex + deckVariations.length) %
                      deckVariations.length;

                  return (
                    <div
                      key={v.id}
                      style={{
                        transform: isActive
                          ? "translateY(0px) scale(1) rotate(0deg)"
                          : `translateY(${12 + offsetIdx * 6}px) scale(${1 - offsetIdx * 0.03}) rotate(${offsetIdx * 0.5 - 0.25}deg)`,
                        zIndex: isActive ? 10 : 10 - offsetIdx,
                        opacity: isActive ? 1 : 0.35 - offsetIdx * 0.12,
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
                        "absolute top-0 left-0 w-full h-full p-6 rounded-2xl transition-all duration-500 ease-out flex flex-col justify-between bg-card/90 dark:bg-card/65 backdrop-blur-md border border-border/40 shadow-lg",
                        isActive
                          ? "pointer-events-auto"
                          : "cursor-pointer select-none hover:shadow-xl",
                        isChosen &&
                          isActive &&
                          "border border-emerald-500/80 shadow-[0_4px_25px_-2px_rgba(16,185,129,0.15)] bg-card/95",
                      )}
                    >
                      {/* Overlay to cycle cards on click when they are in the background */}
                      {!isActive && (
                        <div className="absolute inset-0 bg-transparent z-20 cursor-pointer rounded-2xl" />
                      )}

                      <div className="space-y-3 overflow-y-auto pr-1 flex-1">
                        <div className="flex items-center justify-between border-b border-border/10 pb-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-muted border border-border/20 text-foreground text-[11px] font-black uppercase tracking-wider">
                            {isVGenerating
                              ? "Generating..."
                              : `Variation ${String.fromCharCode(65 + vIndex)} · ${getToneLabel(v.tone_setting)}`}
                          </span>
                          {!isVGenerating && vIndex === 0 && (
                            <span
                              className="text-[11px] text-muted-foreground font-bold"
                              suppressHydrationWarning
                            >
                              {new Date(v.created_at).toLocaleTimeString([], {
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
                          <p className="text-foreground text-base leading-[1.7] whitespace-pre-wrap font-medium">
                            {v.polite_text}
                          </p>
                        )}
                      </div>

                      {/* Actions block only visible on active non-loading card */}
                      {isActive && !isVGenerating && (
                        <div className="flex justify-between items-center gap-2 pt-3 border-t border-border/10 mt-2 shrink-0">
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              onClick={() =>
                                handlePickVariation(parent.id, v.id)
                              }
                              variant={isChosen ? "secondary" : "outline"}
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

                            <Button
                              type="button"
                              disabled={
                                libraryMessageIds.has(v.id) ||
                                addingLibraryId === v.id
                              }
                              onClick={() =>
                                handleAddToLibrary(
                                  parent.raw_text,
                                  v.polite_text,
                                  getParentTone(v.tone_setting),
                                  v.tone_setting,
                                  v.id,
                                )
                              }
                              variant={
                                libraryMessageIds.has(v.id)
                                  ? "ghost"
                                  : "outline"
                              }
                              size="sm"
                              className={cn(
                                "rounded-lg font-bold transition-all",
                                libraryMessageIds.has(v.id) &&
                                  "text-muted-foreground bg-muted/20 border-transparent hover:bg-muted/20",
                              )}
                            >
                              {addingLibraryId === v.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : libraryMessageIds.has(v.id) ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-success" />
                                  In Library
                                </>
                              ) : (
                                <>
                                  <BookOpen className="w-3.5 h-3.5" />
                                  Add to Library
                                </>
                              )}
                            </Button>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <Button
                              type="button"
                              disabled={v.id.startsWith("0.")}
                              onClick={() => handleToggleShare(v.id)}
                              variant={isShared ? "default" : "outline"}
                              size="icon-sm"
                              className={cn(
                                "rounded-lg shrink-0",
                                isShared &&
                                  "bg-primary text-primary-foreground border border-border shadow-neo",
                              )}
                              title={
                                isShared ? "Copy Share Link (Shared)" : "Share"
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
                              onClick={() => handleCopy(v.polite_text, v.id)}
                              variant="outline"
                              size="icon-sm"
                              className="rounded-lg shrink-0"
                              title="Copy Text"
                            >
                              {copiedId === v.id ? (
                                <Check className="w-3.5 h-3.5 text-success" />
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
        <div className="space-y-5 group/item max-w-2xl mx-auto w-full">
          {/* Raw Input (From User) */}
          <div className="bg-muted/60 border border-border p-5 rounded-2xl max-w-xl ml-auto shadow-neo">
            <span className="text-[11px] font-black text-muted-foreground uppercase tracking-wider block mb-1">
              Raw Input
            </span>
            <p className="text-foreground text-[15px] leading-[1.7] font-semibold whitespace-pre-wrap">
              {rawText}
            </p>
          </div>

          {/* Stream Tab Selector */}
          <div className="flex flex-wrap items-center gap-2 mb-1 select-none">
            {streamingVariations.map((_, idx) => {
              const activeStreamId = viewedVariations["streaming"] || "0";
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
          <div className="relative h-[280px] sm:h-[240px] w-full">
            {streamingVariations.map((text, idx) => {
              const activeStreamId = viewedVariations["streaming"] || "0";
              const activeStreamIndex = parseInt(activeStreamId) || 0;
              const isActive = String(idx) === activeStreamId;
              const offsetIdx = isActive
                ? 0
                : (idx - activeStreamIndex + streamingVariations.length) %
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
                    "absolute top-0 left-0 w-full h-full p-6 rounded-2xl transition-all duration-500 ease-out flex flex-col justify-between bg-card border border-border shadow-lg",
                    isActive
                      ? "pointer-events-auto"
                      : "cursor-pointer select-none hover:shadow-xl",
                  )}
                >
                  {!isActive && (
                    <div className="absolute inset-0 bg-transparent z-20 cursor-pointer rounded-2xl" />
                  )}

                  <div className="space-y-3 overflow-y-auto pr-1">
                    <div className="flex items-center justify-between border-b border-border/10 pb-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-muted border border-border/10 text-foreground text-[11px] font-black uppercase tracking-wider">
                        Variation {String.fromCharCode(65 + idx)} ·{" "}
                        {getToneLabel(toneSetting)}
                      </span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1.5 font-bold">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-foreground" />
                        Streaming...
                      </span>
                    </div>

                    {text ? (
                      <p className="text-foreground text-base leading-[1.7] whitespace-pre-wrap font-medium">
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
              <div className="absolute top-0 left-0 w-full h-full p-6 rounded-2xl bg-card border border-border shadow-lg flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-border/10 pb-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-muted border border-border/10 text-muted-foreground text-[11px] font-black uppercase tracking-wider">
                      Variation A · {getToneLabel(toneSetting)}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1.5 font-bold">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-foreground" />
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
  );
}
