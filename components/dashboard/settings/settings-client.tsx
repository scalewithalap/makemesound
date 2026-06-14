"use client";

import React, { useState } from "react";
import { User, Shield, Link2, Bell, Zap, Database, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { type StreakData } from "../streak-badge";

import ProfileSection from "./profile-section";
import SecuritySection from "./security-section";
import ConnectedAccountsSection from "./connected-accounts-section";
import NotificationsSection from "./notifications-section";
import UsageBillingSection from "./usage-billing-section";
import DataPrivacySection from "./data-privacy-section";

interface Identity {
  id: string;
  provider: string;
  last_sign_in_at?: string;
}

interface SettingsClientProps {
  user: {
    id: string;
    email: string;
    displayName: string;
    avatarUrl: string | null;
    subscriptionTier: string;
  };
  hasPassword: boolean;
  identities: Identity[];
  emailPreferences: {
    weeklyDigest: boolean;
    marketingEmails: boolean;
  };
  dailyUsed: number;
  dailyLimit: number;
  maxChars: number;
  streakData: StreakData | null;
}

export default function SettingsClient({
  user,
  hasPassword,
  identities,
  emailPreferences,
  dailyUsed,
  dailyLimit,
  maxChars,
  streakData,
}: SettingsClientProps) {
  const [activeTab, setActiveTab] = useState("profile");

  const tabs = [
    { id: "profile", name: "Profile", icon: User },
    { id: "security", name: "Security", icon: Shield },
    { id: "accounts", name: "Connected Accounts", icon: Link2 },
    { id: "notifications", name: "Notifications", icon: Bell },
    { id: "billing", name: "Usage & Billing", icon: Zap },
    { id: "privacy", name: "Data & Privacy", icon: Database },
  ];

  const renderActiveTab = () => {
    switch (activeTab) {
      case "profile":
        return <ProfileSection user={user} />;
      case "security":
        return <SecuritySection hasPassword={hasPassword} />;
      case "accounts":
        return <ConnectedAccountsSection identities={identities} hasPassword={hasPassword} />;
      case "notifications":
        return (
          <NotificationsSection
            initialWeeklyDigest={emailPreferences.weeklyDigest}
            initialMarketingEmails={emailPreferences.marketingEmails}
          />
        );
      case "billing":
        return (
          <UsageBillingSection
            subscriptionTier={user.subscriptionTier}
            dailyUsed={dailyUsed}
            dailyLimit={dailyLimit}
            maxChars={maxChars}
            streakData={streakData}
          />
        );
      case "privacy":
        return <DataPrivacySection />;
      default:
        return <ProfileSection user={user} />;
    }
  };

  return (
    <div className="flex-1 min-h-screen bg-background relative p-4 sm:p-6 md:p-8">
      {/* Settings Navigation Header */}
      <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-black text-foreground uppercase tracking-wide">
            Account Settings
          </h2>
          <p className="text-xs text-muted-foreground font-semibold">
            Customize your preferences, manage credentials, security, and subscription.
          </p>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 py-1.5 px-3.5 rounded-lg bg-card hover:bg-neutral-55 border-2 border-border text-xs font-black uppercase shadow-3xs hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Dashboard
        </Link>
      </div>

      {/* Main Settings Panel */}
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-6 items-start">
        {/* Navigation Sidebar Tabs */}
        <div className="w-full md:w-64 shrink-0 flex md:flex-col gap-2 overflow-x-auto md:overflow-x-visible pb-2.5 md:pb-0 scrollbar-none border-b-2 md:border-b-0 border-border md:border-none">
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border-2 font-black text-xs uppercase tracking-wider transition-all duration-150 cursor-pointer shrink-0 select-none ${
                  isActive
                    ? "bg-violet-650 text-white border-border shadow-neo-sm translate-x-px translate-y-px"
                    : "bg-white text-muted-foreground border-border hover:bg-neutral-50 shadow-3xs"
                }`}
              >
                <TabIcon className="w-4 h-4 shrink-0" />
                {tab.name}
              </button>
            );
          })}
        </div>

        {/* Dynamic Section Viewer */}
        <div className="flex-1 w-full bg-white border-2 border-border rounded-xl shadow-neo p-5 sm:p-7 min-h-[500px]">
          {renderActiveTab()}
        </div>
      </div>
    </div>
  );
}
