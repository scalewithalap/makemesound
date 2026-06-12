"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Check, ChevronRight, HelpCircle } from "lucide-react";
import CheckoutButton from "./checkout-button";

interface ProductIds {
  silverMonthly: string;
  silverAnnual: string;
  silverLifetime: string;
  goldMonthly: string;
  goldAnnual: string;
  goldLifetime: string;
}

interface PricingClientProps {
  initialTier: string;
  isLoggedIn: boolean;
  productIds: ProductIds;
  dodoMode: "test" | "live";
}

export default function PricingClient({
  initialTier = "free",
  isLoggedIn,
  productIds,
  dodoMode,
}: PricingClientProps) {
  const [billingInterval, setBillingInterval] = useState<"monthly" | "annual" | "lifetime">("monthly");

  const tier = initialTier.toLowerCase();

  // Helper to determine product ID to charge
  const getSilverProductId = () => {
    if (billingInterval === "monthly") return productIds.silverMonthly;
    if (billingInterval === "annual") return productIds.silverAnnual;
    return productIds.silverLifetime;
  };

  const getGoldProductId = () => {
    if (billingInterval === "monthly") return productIds.goldMonthly;
    if (billingInterval === "annual") return productIds.goldAnnual;
    return productIds.goldLifetime;
  };

  return (
    <div className="relative min-h-screen bg-zinc-950 text-zinc-100 font-sans overflow-hidden flex flex-col justify-between">
      {/* Mesh gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-radial-gradient from-violet-900/20 via-indigo-950/5 to-transparent blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-48 left-1/4 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 h-20 flex items-center justify-between border-b border-zinc-900/60">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-linear-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-md shadow-violet-500/10">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight bg-linear-to-r from-zinc-50 to-zinc-300 bg-clip-text text-transparent">
            makemesound.xyz
          </span>
        </Link>
        <Link
          href={isLoggedIn ? "/dashboard" : "/"}
          className="px-4 py-2 text-sm font-medium border border-zinc-800 hover:border-zinc-700 bg-zinc-900/40 hover:bg-zinc-900/80 rounded-xl transition-all flex items-center gap-1.5"
        >
          {isLoggedIn ? "Back to Dashboard" : "Back to Home"}
          <ChevronRight className="w-4 h-4" />
        </Link>
      </header>

      {/* Main Container */}
      <main className="relative z-10 flex-1 flex flex-col items-center max-w-6xl mx-auto px-6 py-16 text-center w-full">
        {/* Title */}
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4 bg-linear-to-b from-zinc-50 via-zinc-100 to-zinc-400 bg-clip-text text-transparent">
          Simple, transparent pricing
        </h1>
        <p className="text-zinc-400 text-base sm:text-lg max-w-2xl mb-10 leading-relaxed">
          Unlock the full potential of AI voice transformations. Choose a plan that matches your writing style and limits.
        </p>

        {/* Toggle Billing Interval */}
        <div className="inline-flex items-center p-1 bg-zinc-900/90 border border-zinc-805 rounded-full shadow-inner mb-16">
          <button
            onClick={() => setBillingInterval("monthly")}
            className={`px-5 py-2.5 text-xs font-semibold rounded-full transition-all duration-300 cursor-pointer ${
              billingInterval === "monthly"
                ? "bg-linear-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-600/10"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingInterval("annual")}
            className={`px-5 py-2.5 text-xs font-semibold rounded-full transition-all duration-300 relative cursor-pointer ${
              billingInterval === "annual"
                ? "bg-linear-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-600/10"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Annual
            <span className="absolute -top-3 -right-2 px-1.5 py-0.5 bg-emerald-500 text-[8px] font-bold text-white uppercase tracking-wider rounded-md animate-pulse">
              Save $20+
            </span>
          </button>
          <button
            onClick={() => setBillingInterval("lifetime")}
            className={`px-5 py-2.5 text-xs font-semibold rounded-full transition-all duration-300 relative cursor-pointer ${
              billingInterval === "lifetime"
                ? "bg-linear-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-600/10"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Lifetime
            <span className="absolute -top-3 -right-3 px-1.5 py-0.5 bg-violet-600 text-[8px] font-bold text-white uppercase tracking-wider rounded-md shadow-sm">
              Best Value
            </span>
          </button>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl items-stretch">
          
          {/* Plan 1: Free */}
          <div className="flex flex-col justify-between p-8 bg-zinc-900/35 border border-zinc-900 rounded-2xl relative text-left">
            <div>
              <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider block mb-2">Free Plan</span>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl font-extrabold text-zinc-100">$0</span>
                <span className="text-zinc-500 text-sm">forever</span>
              </div>
              <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                Try out standard voice tones and basic drafts with our entry limit.
              </p>
              
              <div className="border-t border-zinc-800/60 my-6" />
              
              <ul className="space-y-3.5 text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>3 transformations per day</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>Base translation quality</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>6 standard voice tones</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>Saved history</span>
                </li>
              </ul>
            </div>
            
            <div className="mt-8">
              {tier === "free" ? (
                <button
                  disabled
                  className="w-full h-11 rounded-xl bg-zinc-800/40 border border-zinc-800 text-zinc-450 font-semibold cursor-not-allowed text-sm text-center"
                >
                  Current Plan
                </button>
              ) : (
                <Link
                  href={isLoggedIn ? "/dashboard" : "/login"}
                  className="w-full h-11 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900/40 hover:bg-zinc-900/80 text-zinc-300 font-semibold text-sm flex items-center justify-center transition-all"
                >
                  {isLoggedIn ? "Go to Dashboard" : "Sign Up Free"}
                </Link>
              )}
            </div>
          </div>

          {/* Plan 2: Silver */}
          <div className="flex flex-col justify-between p-8 bg-zinc-900/35 border border-zinc-900 rounded-2xl relative text-left">
            <div>
              <span className="text-zinc-400 text-xs font-semibold uppercase tracking-wider block mb-2">Silver Plan</span>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl font-extrabold text-zinc-100">
                  {billingInterval === "monthly" && "$9.95"}
                  {billingInterval === "annual" && "$99.50"}
                  {billingInterval === "lifetime" && "$199"}
                </span>
                <span className="text-zinc-500 text-sm">
                  {billingInterval === "monthly" && "/mo"}
                  {billingInterval === "annual" && "/yr"}
                  {billingInterval === "lifetime" && " one-time"}
                </span>
              </div>
              <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                Excellent for active writers, communication pros, and creators.
              </p>
              
              <div className="border-t border-zinc-800/60 my-6" />
              
              <ul className="space-y-3.5 text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span className="font-semibold text-zinc-100">30 translations per day</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>Premium AI models (DeepSeek)</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>High-speed generation</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>Priority email support</span>
                </li>
              </ul>
            </div>
            
            <div className="mt-8">
              {tier === "silver" ? (
                <button
                  disabled
                  className="w-full h-11 rounded-xl bg-zinc-800/40 border border-zinc-800 text-zinc-450 font-semibold cursor-not-allowed text-sm text-center"
                >
                  Current Plan
                </button>
              ) : isLoggedIn ? (
                <CheckoutButton
                  productId={getSilverProductId()}
                  mode={dodoMode}
                  className="w-full h-11 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 text-zinc-100 text-sm shadow-sm active:scale-[0.98]"
                >
                  Upgrade to Silver
                </CheckoutButton>
              ) : (
                <Link
                  href="/login"
                  className="w-full h-11 rounded-xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 text-zinc-100 font-semibold text-sm flex items-center justify-center transition-all"
                >
                  Upgrade to Silver
                </Link>
              )}
            </div>
          </div>

          {/* Plan 3: Gold (Most Popular) */}
          <div className="flex flex-col justify-between p-8 bg-zinc-900/40 border-2 border-violet-600 rounded-2xl relative text-left shadow-xl shadow-violet-950/10">
            {/* Glow accent */}
            <div className="absolute inset-0 bg-violet-600/5 rounded-2xl pointer-events-none" />
            <span className="absolute -top-3.5 left-8 px-3 py-1 bg-linear-to-r from-violet-600 to-indigo-600 text-[10px] font-bold text-white uppercase tracking-wider rounded-full shadow-md shadow-violet-600/20">
              Most Popular
            </span>
            
            <div>
              <span className="text-zinc-300 text-xs font-semibold uppercase tracking-wider block mb-2">Gold Plan</span>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl font-extrabold text-zinc-100">
                  {billingInterval === "monthly" && "$19.95"}
                  {billingInterval === "annual" && "$199.50"}
                  {billingInterval === "lifetime" && "$349"}
                </span>
                <span className="text-zinc-500 text-sm">
                  {billingInterval === "monthly" && "/mo"}
                  {billingInterval === "annual" && "/yr"}
                  {billingInterval === "lifetime" && " one-time"}
                </span>
              </div>
              <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                Unlimited capabilities for power users, business owners, and studios.
              </p>
              
              <div className="border-t border-zinc-800/80 my-6" />
              
              <ul className="space-y-3.5 text-sm text-zinc-300">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span className="font-semibold text-zinc-100">Unlimited translations</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>State-of-the-art Ultra AI models</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>Instant/Zero-queue speed</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>VIP 24/7 dedicated support</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-violet-400 shrink-0 mt-0.5" />
                  <span>Custom tone preset requests</span>
                </li>
              </ul>
            </div>
            
            <div className="mt-8 relative z-10">
              {tier === "gold" ? (
                <button
                  disabled
                  className="w-full h-11 rounded-xl bg-zinc-800/40 border border-zinc-850 text-zinc-450 font-semibold cursor-not-allowed text-sm text-center"
                >
                  Current Plan
                </button>
              ) : isLoggedIn ? (
                <CheckoutButton
                  productId={getGoldProductId()}
                  mode={dodoMode}
                  className="w-full h-11 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-sm shadow-md shadow-violet-600/10 hover:shadow-violet-600/25 active:scale-[0.98]"
                >
                  Upgrade to Gold
                </CheckoutButton>
              ) : (
                <Link
                  href="/login"
                  className="w-full h-11 rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold text-sm flex items-center justify-center transition-all shadow-md shadow-violet-600/10"
                >
                  Upgrade to Gold
                </Link>
              )}
            </div>
          </div>

        </div>

        {/* FAQs */}
        <section className="mt-28 w-full max-w-4xl text-left border-t border-zinc-900/60 pt-16">
          <h2 className="text-2xl font-bold text-zinc-200 mb-8 text-center flex items-center justify-center gap-2">
            <HelpCircle className="w-5 h-5 text-violet-400" />
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <h4 className="font-semibold text-zinc-200">How do Dodo Payments checkouts work?</h4>
              <p className="text-sm text-zinc-400 leading-relaxed">
                When you click upgrade, Dodo Payments loads a secure overlay checkout right on this page. You can complete payments via Credit Card, Apple Pay, Google Pay, or other local payment methods.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-zinc-200">Can I change or cancel my plan later?</h4>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Yes, absolutely! Logged-in users can click "Manage Subscription" directly in their dashboard to open the secure Dodo portal. From there, you can cancel, switch billing cycles, or update billing info.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-zinc-200">What is the "Lifetime" option?</h4>
              <p className="text-sm text-zinc-400 leading-relaxed">
                The Lifetime plan is a single one-time payment. Once purchased, you get permanent access to that tier (Silver or Gold features) forever with no recurring monthly or annual subscription fees.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-zinc-200">Is my payment secure?</h4>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Yes. All transactions are securely processed and encrypted by Dodo Payments, a merchant of record complying with top-tier security standards (PCI-DSS compliant).
              </p>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between border-t border-zinc-900/60 text-zinc-500 text-xs">
        <p>
          &copy; {new Date().getFullYear()} Make Me Sound. All rights reserved.
        </p>
        <p className="mt-2 sm:mt-0">
          Billing processed securely via Dodo Payments.
        </p>
      </footer>
    </div>
  );
}
