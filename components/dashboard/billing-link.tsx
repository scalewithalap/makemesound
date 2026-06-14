"use client";

import React, { useState } from "react";
import CancelFlow from "./cancel-flow";

interface BillingLinkProps {
  customerId: string;
  tier: string;
}

export default function BillingLink({ customerId, tier }: BillingLinkProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex flex-col gap-1 mt-1">
      <button
        onClick={() => setIsOpen(true)}
        className="text-[9px] text-violet-650 hover:text-violet-750 font-bold underline text-left leading-none cursor-pointer"
        type="button"
      >
        Manage Subscription
      </button>
      <a
        href={`/api/customer-portal?customer_id=${customerId}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-[9px] text-zinc-400 hover:text-zinc-550 font-medium underline text-left leading-none"
      >
        Billing Details (Invoice/Card)
      </a>

      <CancelFlow
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        tier={tier}
      />
    </div>
  );
}
