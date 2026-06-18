import { createAdmin } from "@/lib/db/supabase";
import { TrendingUp, Users, DollarSign, Award } from "lucide-react";

interface CancelFeedback {
  reason: string;
  comment?: string;
  acceptedOffer?: boolean;
  timestamp: string;
}

interface ProfileRecord {
  subscription_tier: string | null;
  subscription_type: string | null;
  cancellation_feedback: CancelFeedback | null;
}

export default async function AdminDashboardPage() {
  const supabase = createAdmin();

  // 1. Fetch Profile metrics
  const { data: profiles, error: profileError } = await supabase
    .from("profiles")
    .select("subscription_tier, subscription_type, cancellation_feedback");

  if (profileError) {
    console.error("Dashboard error: failed to query profiles", profileError);
  }

  const typedProfiles = (profiles || []) as unknown as ProfileRecord[];

  const totalUsers = typedProfiles.length;
  const freeUsers = typedProfiles.filter(
    (p) => !p.subscription_tier || p.subscription_tier.toLowerCase() === "free",
  ).length;
  const silverUsers = typedProfiles.filter(
    (p) => p.subscription_tier?.toLowerCase() === "silver",
  ).length;
  const goldUsers = typedProfiles.filter(
    (p) => p.subscription_tier?.toLowerCase() === "gold",
  ).length;
  const paidUsersCount = silverUsers + goldUsers;

  const paidRatio =
    totalUsers > 0 ? ((paidUsersCount / totalUsers) * 100).toFixed(1) : "0";

  // MRR & LTV Sales calculations
  const silverSubsCount = typedProfiles.filter(
    (p) =>
      p.subscription_tier?.toLowerCase() === "silver" &&
      p.subscription_type === "subscription",
  ).length;
  const goldSubsCount = typedProfiles.filter(
    (p) =>
      p.subscription_tier?.toLowerCase() === "gold" &&
      p.subscription_type === "subscription",
  ).length;
  const estimatedMrr = silverSubsCount * 9.95 + goldSubsCount * 19.95;

  const silverLifetimeCount = typedProfiles.filter(
    (p) =>
      p.subscription_tier?.toLowerCase() === "silver" &&
      p.subscription_type === "lifetime",
  ).length;
  const goldLifetimeCount = typedProfiles.filter(
    (p) =>
      p.subscription_tier?.toLowerCase() === "gold" &&
      p.subscription_type === "lifetime",
  ).length;
  const totalLifetimeSales =
    silverLifetimeCount * 199 + goldLifetimeCount * 349;

  // 2. Fetch WAU / DAU from analytics
  const wauLimitDate = new Date();
  wauLimitDate.setDate(wauLimitDate.getDate() - 7);
  const dauLimitDate = new Date();
  dauLimitDate.setHours(dauLimitDate.getHours() - 24);

  const { data: wauData } = await supabase
    .from("analytics_events")
    .select("user_id")
    .gte("created_at", wauLimitDate.toISOString());

  const { data: dauData } = await supabase
    .from("analytics_events")
    .select("user_id")
    .gte("created_at", dauLimitDate.toISOString());

  const wau = new Set(wauData?.map((e) => e.user_id).filter(Boolean)).size;
  const dau = new Set(dauData?.map((e) => e.user_id).filter(Boolean)).size;

  // 3. Upgrade funnel stats
  const { count: initiatedCount } = await supabase
    .from("analytics_events")
    .select("id", { count: "exact", head: true })
    .eq("event_type", "upgrade.initiated");

  const { count: completedCount } = await supabase
    .from("analytics_events")
    .select("id", { count: "exact", head: true })
    .eq("event_type", "upgrade.completed");

  const upgradesInitiated = initiatedCount || 0;
  const upgradesCompleted = completedCount || 0;
  const conversionRate =
    upgradesInitiated > 0
      ? ((upgradesCompleted / upgradesInitiated) * 100).toFixed(1)
      : "0";

  // 4. Fetch most popular tones (last 30 days)
  const toneLimitDate = new Date();
  toneLimitDate.setDate(toneLimitDate.getDate() - 30);
  const { data: messages } = await supabase
    .from("messages")
    .select("tone_setting")
    .gte("created_at", toneLimitDate.toISOString());

  const toneCounts: Record<string, number> = {};
  messages?.forEach((m) => {
    if (m.tone_setting) {
      const tone = m.tone_setting.replace(/_/g, " ").toLowerCase();
      toneCounts[tone] = (toneCounts[tone] || 0) + 1;
    }
  });

  const popularTones = Object.entries(toneCounts)
    .map(([tone, count]) => ({ tone, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // 5. Churn reasons feedback breakdown
  const churnCounts: Record<string, number> = {};
  typedProfiles.forEach((p) => {
    if (p.cancellation_feedback && p.cancellation_feedback.reason) {
      const reason = p.cancellation_feedback.reason;
      churnCounts[reason] = (churnCounts[reason] || 0) + 1;
    }
  });

  const churnReasons = Object.entries(churnCounts)
    .map(([reason, count]) => ({ reason, count }))
    .sort((a, b) => b.count - a.count);

  const totalChurnFeedback = churnReasons.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  // Math for conic gradient (Tier distribution)
  const freePct = totalUsers > 0 ? (freeUsers / totalUsers) * 100 : 0;
  const silverPct = totalUsers > 0 ? (silverUsers / totalUsers) * 100 : 0;
  const goldPct = totalUsers > 0 ? (goldUsers / totalUsers) * 100 : 0;

  // conic gradient strings
  const stop1 = freePct.toFixed(1);
  const stop2 = (freePct + silverPct).toFixed(1);

  // CSS conic-gradient string: Free (violet), Silver (indigo), Gold (amber)
  const tierGradient = `conic-gradient(#8b5cf6 0% ${stop1}%, #4f46e5 ${stop1}% ${stop2}%, #f59e0b ${stop2}% 100%)`;

  return (
    <div className="space-y-10">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-white">
          Admin Overview
        </h1>
        <p className="text-zinc-400 text-xs mt-1">
          Live statistics, user conversions, and product usage charts.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Users */}
        <div className="bg-zinc-950/40 border border-zinc-900 rounded-2xl p-5 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
              Total Audience
            </span>
            <div className="w-8 h-8 rounded-lg bg-violet-950/30 border border-violet-900/30 flex items-center justify-center text-violet-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">{totalUsers}</span>
            <span className="text-[10px] text-zinc-400">
              profiles registered
            </span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[10px] text-zinc-500">
            <span className="text-emerald-400 font-semibold">{dau} DAU</span>
            <span>•</span>
            <span>{wau} WAU active this week</span>
          </div>
        </div>

        {/* Card 2: Paid Ratio */}
        <div className="bg-zinc-950/40 border border-zinc-900 rounded-2xl p-5 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
              Paid User Ratio
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-950/30 border border-indigo-900/30 flex items-center justify-center text-indigo-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">{paidRatio}%</span>
            <span className="text-[10px] text-zinc-400">conversion rate</span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[10px] text-zinc-500">
            <span>
              {paidUsersCount} total paying users ({silverUsers} Silver,{" "}
              {goldUsers} Gold)
            </span>
          </div>
        </div>

        {/* Card 3: MRR */}
        <div className="bg-zinc-950/40 border border-zinc-900 rounded-2xl p-5 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
              Estimated MRR
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-950/30 border border-amber-900/30 flex items-center justify-center text-amber-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">
              ${estimatedMrr.toFixed(2)}
            </span>
            <span className="text-[10px] text-zinc-400">USD / mo</span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[10px] text-zinc-500">
            <span>From active recurring subscriptions</span>
          </div>
        </div>

        {/* Card 4: Lifetime LTV Sales */}
        <div className="bg-zinc-950/40 border border-zinc-900 rounded-2xl p-5 relative overflow-hidden backdrop-blur-md">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
              LTV Lifetime Sales
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-950/30 border border-emerald-900/30 flex items-center justify-center text-emerald-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">
              ${totalLifetimeSales.toFixed(2)}
            </span>
            <span className="text-[10px] text-zinc-400">USD total</span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[10px] text-zinc-500">
            <span>
              {silverLifetimeCount + goldLifetimeCount} lifetime purchases
              purchased
            </span>
          </div>
        </div>
      </div>

      {/* Main Charts Layout Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1: Tier Distribution (Conic Gradient Donut) */}
        <div className="bg-zinc-950/40 border border-zinc-900 rounded-3xl p-6 sm:p-8 backdrop-blur-md space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
            <h2 className="text-sm font-bold text-white">Tier Distributions</h2>
            <span className="text-[10px] text-zinc-500">
              All Registered Accounts
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-4">
            {/* Donut Chart Rendering */}
            <div
              className="relative w-40 h-40 rounded-full flex items-center justify-center transition-transform hover:scale-102"
              style={{ background: tierGradient }}
            >
              {/* Central Hole cutout */}
              <div className="absolute w-28 h-28 rounded-full bg-[#09090b] flex flex-col items-center justify-center shadow-inner">
                <span className="text-xl font-bold text-white">
                  {totalUsers}
                </span>
                <span className="text-[9px] text-zinc-500 uppercase tracking-wider font-semibold">
                  Users
                </span>
              </div>
            </div>

            {/* Labels Ledger */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-3.5 h-3.5 rounded-md bg-violet-500 shrink-0" />
                <div className="min-w-0">
                  <span className="block text-xs font-semibold text-zinc-300">
                    Free Tier
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    {freeUsers} users ({freePct.toFixed(1)}%)
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-3.5 h-3.5 rounded-md bg-indigo-600 shrink-0" />
                <div className="min-w-0">
                  <span className="block text-xs font-semibold text-zinc-300">
                    Silver Tier
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    {silverUsers} users ({silverPct.toFixed(1)}%)
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-3.5 h-3.5 rounded-md bg-amber-500 shrink-0" />
                <div className="min-w-0">
                  <span className="block text-xs font-semibold text-zinc-300">
                    Gold Tier
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    {goldUsers} users ({goldPct.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Chart 2: Converting Funnels (Grid-based Horizontal Bars) */}
        <div className="bg-zinc-950/40 border border-zinc-900 rounded-3xl p-6 sm:p-8 backdrop-blur-md space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
            <h2 className="text-sm font-bold text-white">Conversion Funnel</h2>
            <span className="text-[10px] text-zinc-500">
              Initiations vs Upgrades
            </span>
          </div>

          <div className="space-y-6 py-2">
            {/* Step 1: Upgrades Initiated */}
            <div className="space-y-2">
              <div className="flex justify-between items-baseline text-xs">
                <span className="font-semibold text-zinc-300">
                  1. Checkout Initiated
                </span>
                <span className="font-bold text-white">
                  {upgradesInitiated} sessions
                </span>
              </div>
              <div className="h-3.5 w-full bg-zinc-900 rounded-lg overflow-hidden border border-zinc-850">
                <div
                  className="h-full bg-violet-650 transition-all duration-500 rounded-r-lg"
                  style={{ width: "100%" }}
                />
              </div>
            </div>

            {/* Step 2: Upgrades Completed */}
            <div className="space-y-2">
              <div className="flex justify-between items-baseline text-xs">
                <span className="font-semibold text-zinc-300">
                  2. Checkout Completed
                </span>
                <span className="font-bold text-white">
                  {upgradesCompleted} transactions
                </span>
              </div>
              <div className="h-3.5 w-full bg-zinc-900 rounded-lg overflow-hidden border border-zinc-850">
                <div
                  className="h-full bg-indigo-600 transition-all duration-500 rounded-r-lg"
                  style={{ width: `${conversionRate}%` }}
                />
              </div>
            </div>

            {/* Funnel Efficiency */}
            <div className="pt-2 flex justify-between items-center bg-zinc-950/60 p-4 border border-zinc-900 rounded-2xl">
              <div>
                <span className="block text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
                  Conversion Rate
                </span>
                <span className="text-[11px] text-zinc-400">
                  Initiated to payment completed
                </span>
              </div>
              <span className="text-2xl font-black text-violet-400 font-sans">
                {conversionRate}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 3: Popular Tones (CSS Bar Grid) */}
        <div className="bg-zinc-950/40 border border-zinc-900 rounded-3xl p-6 sm:p-8 backdrop-blur-md space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
            <h2 className="text-sm font-bold text-white">
              Popular Tones (Last 30d)
            </h2>
            <span className="text-[10px] text-zinc-500">
              Most requested emotion targets
            </span>
          </div>

          <div className="space-y-4 py-2">
            {popularTones.length > 0 ? (
              popularTones.map((item) => {
                const maxVal = popularTones[0].count;
                const percentage = maxVal > 0 ? (item.count / maxVal) * 100 : 0;
                return (
                  <div key={item.tone} className="space-y-1">
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="font-semibold text-zinc-300 capitalize">
                        {item.tone}
                      </span>
                      <span className="text-[10px] text-zinc-500 font-semibold">
                        {item.count} messages
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-850">
                      <div
                        className="h-full bg-linear-to-r from-violet-650 to-indigo-650 transition-all duration-500 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-zinc-550 py-4 text-center">
                No translations recorded in the last 30 days.
              </p>
            )}
          </div>
        </div>

        {/* Chart 4: Churn Feedback Reasons */}
        <div className="bg-zinc-950/40 border border-zinc-900 rounded-3xl p-6 sm:p-8 backdrop-blur-md space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
            <h2 className="text-sm font-bold text-white">
              Cancellation Feedbacks
            </h2>
            <span className="text-[10px] text-zinc-500">
              Primary reasons for subscription churn
            </span>
          </div>

          <div className="space-y-4 py-2">
            {churnReasons.length > 0 ? (
              churnReasons.map((item) => {
                const total = totalChurnFeedback;
                const percentage = total > 0 ? (item.count / total) * 100 : 0;
                return (
                  <div key={item.reason} className="space-y-1.5">
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="font-semibold text-zinc-300">
                        {item.reason}
                      </span>
                      <span className="text-[10px] text-zinc-550 font-bold">
                        {item.count} votes ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-zinc-900/60 rounded-full overflow-hidden border border-zinc-850">
                      <div
                        className="h-full bg-amber-500 transition-all duration-500 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-zinc-550 py-4 text-center">
                No subscription cancellations logged yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
