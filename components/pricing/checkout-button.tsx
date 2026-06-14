"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface LemonSqueezyEvent {
  event: string;
  [key: string]: unknown;
}

interface LemonSqueezyInstance {
  Setup: (options: { eventHandler: (event: LemonSqueezyEvent) => void }) => void;
  Url: {
    Open: (url: string) => void;
    Build: (url: string) => string;
  };
}

declare global {
  interface Window {
    LemonSqueezy?: LemonSqueezyInstance;
  }
}

interface CheckoutButtonProps {
  productId: string; // This will hold the Lemon Squeezy variant ID
  disabled?: boolean;
  className?: string;
  variant?: "default" | "outline" | "secondary" | "ghost" | "destructive" | "link";
  children: React.ReactNode;
}

export default function CheckoutButton({
  productId,
  disabled = false,
  className = "",
  variant = "default",
  children,
}: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const LemonSqueezy = window.LemonSqueezy;
      if (LemonSqueezy) {
        LemonSqueezy.Setup({
          eventHandler: (event: LemonSqueezyEvent) => {
            console.log("Lemon Squeezy Checkout Event:", event);
            if (event.event === "Checkout.Success") {
              router.refresh();
            }
          },
        });
      }
    }
  }, [router]);

  const handleCheckout = async () => {
    if (loading || disabled) return;
    setLoading(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ productId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create checkout session");
      }

      let { checkout_url } = await response.json();

      const LemonSqueezy = window.LemonSqueezy;
      if (LemonSqueezy) {
        if (typeof LemonSqueezy.Url.Build === "function") {
          checkout_url = LemonSqueezy.Url.Build(checkout_url);
        }
        LemonSqueezy.Url.Open(checkout_url);
      } else {
        // Fallback to direct redirect if overlay script not loaded
        window.location.href = checkout_url;
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert(
          error instanceof Error
              ? error.message
              : "An unexpected error occurred during checkout.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={variant}
      onClick={handleCheckout}
      disabled={disabled || loading}
      className={className}
    >
      {loading ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : null}
      {children}
    </Button>
  );
}

