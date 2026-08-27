"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CheckCircle, Loader2, ArrowRight } from "lucide-react";
import { useToast } from "../../ui/toast";
import { trackEventClient } from "@/lib/analytics/client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { TIER_LIMITS } from "@/lib/config/tier-limits";

interface CancelFlowProps {
  isOpen: boolean;
  onClose: () => void;
  tier: string;
}

const REASONS = [
  "Too expensive",
  "Not using it enough",
  "Missing features I need",
  "Found a better alternative",
  "Just taking a break",
  "Other",
];

export default function CancelFlow({ isOpen, onClose, tier }: CancelFlowProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const [reason, setReason] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      trackEventClient("cancel.flow_started", { tier });
    }
  }, [isOpen, tier]);

  const handleClose = () => {
    setStep(1);
    setReason("");
    setComment("");
    onClose();
  };

  const handleReasonContinue = () => {
    trackEventClient("cancel.reason_selected", { reason, tier });
    setStep(2);
  };

  const getCounterOffer = () => {
    switch (reason) {
      case "Too expensive":
        return {
          title: "How about 30% off your next 2 months?",
          description:
            "We'd love to keep you around. Stay on your current plan at a 30% discount.",
          actionText: "Accept 30% Off Offer",
        };
      case "Not using it enough":
      case "Just taking a break":
        return {
          title: "You can pause your subscription for 1 month instead",
          description:
            "Don't lose your transformation history, streak records, templates, or favorites. Take a temporary billing break.",
          actionText: "Pause Subscription for 1 Month",
        };
      default:
        return {
          title: "We'd love to make this work. Here's 30% off to stay.",
          description:
            "Get 30% off your next invoice as a token of our appreciation.",
          actionText: "Accept 30% Off Offer",
        };
    }
  };

  const handleAcceptOffer = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cancel-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason,
          comment,
          acceptedOffer: true,
        }),
      });

      if (!res.ok) throw new Error("Failed to process offer");

      trackEventClient("cancel.offer_accepted", { reason, tier });
      showToast(
        "Offer accepted! Your subscription is preserved. 🎉",
        "success",
      );
      handleClose();
      router.refresh();
    } catch (err) {
      console.error(err);
      showToast("Failed to process discount offer.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleFinalCancel = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cancel-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason,
          comment,
          acceptedOffer: false,
        }),
      });

      if (!res.ok) throw new Error("Failed to cancel subscription");

      showToast(
        "Subscription scheduled for cancellation. We're sad to see you go! 😔",
        "info",
      );
      handleClose();
      router.refresh();
    } catch (err) {
      console.error(err);
      showToast("Failed to cancel subscription.", "error");
    } finally {
      setLoading(false);
    }
  };

  const getTierBenefits = () => {
    const isGold = tier.toLowerCase() === "gold";
    return {
      limit: isGold
        ? `${TIER_LIMITS.gold.dailyTransformations === Infinity ? "Unlimited" : TIER_LIMITS.gold.dailyTransformations} transformations/day`
        : `${TIER_LIMITS.silver.dailyTransformations} transformations/day`,
      model: isGold
        ? `${TIER_LIMITS.gold.name}-tier AI models`
        : `${TIER_LIMITS.silver.name}-tier AI models`,
      freezes: isGold ? "3 streak freezes max" : "1 streak freeze max",
    };
  };

  const benefits = getTierBenefits();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-lg p-6 bg-card border-2 border-border shadow-neo-lg rounded-xl flex flex-col">
        {/* Step Indicator */}
        <div className="flex items-center gap-1 mb-4">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={cn(
                "h-2 rounded-full border border-border transition-all duration-300",
                s === step
                  ? "w-8 bg-primary"
                  : s < step
                    ? "w-4 bg-primary/70"
                    : "w-4 bg-muted",
              )}
            />
          ))}
          <span className="text-[10px] font-black text-muted-foreground uppercase ml-2">
            Step {step} of 3
          </span>
        </div>

        {/* Step 1: Reason Survey */}
        {step === 1 && (
          <div className="space-y-5">
            <DialogHeader>
              <DialogTitle className="text-xl font-black text-foreground mb-1 text-left">
                We're sorry to see you go.
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-xs text-left font-semibold">
                What is the main reason you're cancelling your{" "}
                {tier.toUpperCase()} subscription?
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2.5">
              {REASONS.map((r) => (
                <label
                  key={r}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all cursor-pointer font-bold text-xs select-none",
                    reason === r
                      ? "bg-primary/15 border-primary text-primary shadow-neo -translate-x-px -translate-y-px"
                      : "bg-card border-border text-foreground hover:bg-muted",
                  )}
                >
                  <input
                    type="radio"
                    name="cancellation_reason"
                    value={r}
                    checked={reason === r}
                    onChange={(e) => setReason(e.target.value)}
                    className="h-4 w-4 text-primary border-border focus:ring-primary bg-card"
                  />
                  <span>{r}</span>
                </label>
              ))}
            </div>

            <Button
              disabled={!reason}
              onClick={handleReasonContinue}
              className="w-full mt-2 font-bold flex items-center justify-center gap-1.5"
            >
              Continue
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        )}

        {/* Step 2: Comment & Counter Offer */}
        {step === 2 && (
          <div className="space-y-5">
            <DialogHeader>
              <DialogTitle className="text-xl font-black text-foreground mb-1 text-left">
                Before you make a final choice...
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-xs text-left font-semibold">
                We'd love to make things right. Here is an offer to help you
                stay.
              </DialogDescription>
            </DialogHeader>

            {/* Offer Box */}
            <div className="bg-muted border-2 border-border p-5 rounded-lg text-left space-y-2.5 relative overflow-hidden shadow-neo">
              <div className="absolute right-0 top-0 translate-x-2 -translate-y-2 opacity-5 pointer-events-none">
                <CheckCircle className="w-32 h-32 text-primary" />
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-primary/10 border-2 border-border text-primary text-[9px] font-black rounded uppercase tracking-wide">
                  Exclusive Offer
                </span>
              </div>
              <h3 className="text-sm font-black text-foreground">
                {getCounterOffer().title}
              </h3>
              <p className="text-muted-foreground text-xs leading-relaxed font-semibold">
                {getCounterOffer().description}
              </p>
              <Button
                type="button"
                onClick={handleAcceptOffer}
                disabled={loading}
                variant="secondary"
                className="w-full mt-1.5 font-bold flex items-center justify-center gap-1.5"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  getCounterOffer().actionText
                )}
              </Button>
            </div>

            {/* Optional Comment Input */}
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block">
                Anything else you'd like to tell us? (Optional)
              </label>
              <Textarea
                placeholder="Share your thoughts or what we could improve..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full min-h-17.5 max-h-30 resize-none"
              />
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <Button
                type="button"
                onClick={() => setStep(3)}
                variant="outline"
                className="w-full font-bold"
              >
                No thanks, continue cancelling
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Final Confirmation */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="flex flex-col items-center text-center space-y-2">
              <div className="p-3 bg-destructive/10 border-2 border-border rounded-xl text-destructive shadow-neo animate-bounce w-fit">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <DialogHeader className="items-center text-center">
                <DialogTitle className="text-xl font-black text-foreground">
                  Are you absolutely sure?
                </DialogTitle>
                <DialogDescription className="text-muted-foreground text-xs max-w-sm font-semibold">
                  Your plan benefits will remain active until the end of the
                  current billing cycle, after which you will be downgraded.
                </DialogDescription>
              </DialogHeader>
            </div>

            {/* Loss Warning Box */}
            <div className="bg-muted border-2 border-border rounded-lg p-4 space-y-3 shadow-neo text-left">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block border-b-2 border-border/10 pb-1.5">
                Downgrading will forfeit:
              </span>
              <ul className="space-y-2 text-xs text-foreground/90 font-bold">
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-destructive border border-border" />
                  <span>{benefits.limit} (back to 3/day)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-destructive border border-border" />
                  <span>Access to {benefits.model}</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-destructive border border-border" />
                  <span>Streak protection ({benefits.freezes})</span>
                </li>
              </ul>
              <p className="text-[10px] text-muted-foreground font-semibold italic pt-1">
                Note: Your saved favorites and templates will be preserved and
                accessible if you upgrade again.
              </p>
            </div>

            <div className="flex flex-col gap-3 pt-2">
              <Button
                type="button"
                onClick={handleClose}
                variant="default"
                className="w-full font-bold"
              >
                Keep My Plan
              </Button>
              <Button
                type="button"
                onClick={handleFinalCancel}
                disabled={loading}
                variant="destructive"
                className="w-full font-bold"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Cancelling...
                  </span>
                ) : (
                  `Cancel Subscription`
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
