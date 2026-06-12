"use client";

import { useEffect, useState } from "react";
import { DodoPayments } from "dodopayments-checkout";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

interface CheckoutButtonProps {
  productId: string;
  mode: "test" | "live";
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

export default function CheckoutButton({
  productId,
  mode,
  disabled = false,
  className = "",
  children,
}: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Initialize DodoPayments SDK with the specified mode (test or live)
    DodoPayments.Initialize({
      mode: mode,
      displayType: "overlay",
      onEvent: (event) => {
        console.log("Dodo Checkout Event:", event);
        if (event.event_type === "checkout.closed") {
          // If the checkout closed, refresh state in case webhook finished
          router.refresh();
        }
      },
    });
  }, [router, mode]);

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

      const { checkout_url } = await response.json();

      DodoPayments.Checkout.open({
        checkoutUrl: checkout_url,
      });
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
    <button
      onClick={handleCheckout}
      disabled={disabled || loading}
      className={`relative flex items-center justify-center gap-2 transition-all cursor-pointer font-semibold ${className}`}
    >
      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
      {children}
    </button>
  );
}
