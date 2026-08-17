"use client";

import React, { useState, useTransition } from "react";
import {
  Search,
  ShieldAlert,
  Settings,
  Calendar,
  MessageSquare,
  Flame,
} from "lucide-react";
import { updateUserTier } from "@/app/admin/users/actions";
import { useToast } from "@/components/ui/toast";

export interface AdminUserRecord {
  id: string;
  email: string;
  subscriptionTier: string;
  subscriptionType: string;
  createdAt: string;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  totalMessages: number;
}

interface UsersClientProps {
  initialUsers: AdminUserRecord[];
}

export default function UsersClient({ initialUsers }: UsersClientProps) {
  const { showToast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [users, setUsers] = useState<AdminUserRecord[]>(initialUsers);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTier, setSelectedTier] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // Edit Tier Modal state
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [editTier, setEditTier] = useState("free");
  const [editType, setEditType] = useState("none");

  // Filter & Sort logic
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTier =
      selectedTier === "all" ||
      u.subscriptionTier.toLowerCase() === selectedTier.toLowerCase();

    return matchesSearch && matchesTier;
  });

  const sortedUsers = [...filteredUsers].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case "oldest":
        return (
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      case "messages":
        return b.totalMessages - a.totalMessages;
      case "streak":
        return b.currentStreak - a.currentStreak;
      case "longest_streak":
        return b.longestStreak - a.longestStreak;
      case "last_active":
        if (!a.lastActiveDate) return 1;
        if (!b.lastActiveDate) return -1;
        return (
          new Date(b.lastActiveDate).getTime() -
          new Date(a.lastActiveDate).getTime()
        );
      default:
        return 0;
    }
  });

  const handleOpenEdit = (user: AdminUserRecord) => {
    setEditingUser(user);
    setEditTier(user.subscriptionTier);
    setEditType(user.subscriptionType);
  };

  const handleSaveTier = () => {
    if (!editingUser) return;

    startTransition(async () => {
      const res = await updateUserTier(editingUser.id, editTier, editType);
      if (res.success) {
        showToast("User subscription tier updated successfully! 🎉", "success");

        // Update local state
        setUsers((prev) =>
          prev.map((u) =>
            u.id === editingUser.id
              ? { ...u, subscriptionTier: editTier, subscriptionType: editType }
              : u,
          ),
        );
        setEditingUser(null);
      } else {
        showToast(`Failed to update tier: ${res.error}`, "error");
      }
    });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      {/* Controls: Search, Filter, Sort */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search users by email or user ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-zinc-950/40 border border-zinc-900 focus:border-violet-650 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none transition-all"
          />
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
              Tier Filter:
            </span>
            <select
              value={selectedTier}
              onChange={(e) => setSelectedTier(e.target.value)}
              className="px-3.5 py-2.5 bg-zinc-950/45 border border-zinc-900 focus:border-violet-650 text-xs text-zinc-300 rounded-xl focus:outline-none"
            >
              <option value="all">All Tiers</option>
              <option value="free">Free</option>
              <option value="silver">Silver</option>
              <option value="gold">Gold</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">
              Sort By:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3.5 py-2.5 bg-zinc-950/45 border border-zinc-900 focus:border-violet-650 text-xs text-zinc-300 rounded-xl focus:outline-none"
            >
              <option value="newest">Registration (Newest)</option>
              <option value="oldest">Registration (Oldest)</option>
              <option value="messages">Total Transformations</option>
              <option value="streak">Current Streak</option>
              <option value="longest_streak">Longest Streak</option>
              <option value="last_active">Last Active Date</option>
            </select>
          </div>
        </div>
      </div>

      {/* Directory Table */}
      <div className="bg-zinc-950/40 border border-zinc-900 rounded-2xl overflow-hidden backdrop-blur-md">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-zinc-900 bg-zinc-950/60 text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                <th className="p-4 sm:p-5">User Profile</th>
                <th className="p-4 sm:p-5">Plan Tier</th>
                <th className="p-4 sm:p-5 text-center">Transformations</th>
                <th className="p-4 sm:p-5 text-center">Current Streak</th>
                <th className="p-4 sm:p-5">Last Activity</th>
                <th className="p-4 sm:p-5">Registered</th>
                <th className="p-4 sm:p-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900/60 text-xs text-zinc-300">
              {sortedUsers.length > 0 ? (
                sortedUsers.map((u) => (
                  <tr
                    key={u.id}
                    className="hover:bg-zinc-900/30 transition-colors"
                  >
                    {/* User Profile */}
                    <td className="p-4 sm:p-5 font-medium text-white max-w-xs truncate">
                      <div className="space-y-0.5">
                        <span className="block truncate">{u.email}</span>
                        <span className="block text-[9px] text-zinc-550 truncate font-sans font-normal">
                          ID: {u.id}
                        </span>
                      </div>
                    </td>

                    {/* Plan Tier Badge */}
                    <td className="p-4 sm:p-5 font-semibold">
                      {u.subscriptionTier === "gold" && (
                        <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">
                          Gold{" "}
                          {u.subscriptionType !== "none" &&
                            `• ${u.subscriptionType}`}
                        </span>
                      )}
                      {u.subscriptionTier === "silver" && (
                        <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                          Silver{" "}
                          {u.subscriptionType !== "none" &&
                            `• ${u.subscriptionType}`}
                        </span>
                      )}
                      {u.subscriptionTier !== "gold" &&
                        u.subscriptionTier !== "silver" && (
                          <span className="px-2.5 py-1 text-[10px] font-bold uppercase rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400">
                            Free
                          </span>
                        )}
                    </td>

                    {/* Transformations Count */}
                    <td className="p-4 sm:p-5 text-center font-bold text-white">
                      <div className="flex items-center justify-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-zinc-500" />
                        {u.totalMessages}
                      </div>
                    </td>

                    {/* Streak Info */}
                    <td className="p-4 sm:p-5 text-center">
                      <div className="flex flex-col items-center">
                        <span className="flex items-center gap-1 text-orange-400 font-bold">
                          <Flame className="w-3.5 h-3.5 fill-current" />
                          {u.currentStreak}d
                        </span>
                        <span className="text-[9px] text-zinc-500 font-normal">
                          Max: {u.longestStreak}d
                        </span>
                      </div>
                    </td>

                    {/* Last Active Date */}
                    <td className="p-4 sm:p-5 text-zinc-400">
                      {u.lastActiveDate ? (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-zinc-650" />
                          <span>{formatDate(u.lastActiveDate)}</span>
                        </div>
                      ) : (
                        <span className="text-zinc-600 italic">
                          No activity
                        </span>
                      )}
                    </td>

                    {/* Registered Date */}
                    <td className="p-4 sm:p-5 text-zinc-400">
                      {formatDate(u.createdAt)}
                    </td>

                    {/* Actions */}
                    <td className="p-4 sm:p-5 text-right">
                      <button
                        onClick={() => handleOpenEdit(u)}
                        className="p-2 bg-zinc-900 hover:bg-zinc-800 hover:text-white border border-zinc-800 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1"
                        title="Manage subscription tier"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="p-10 text-center text-zinc-550 italic"
                  >
                    No users matching the filters found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Manage Tier Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 select-none animate-fade-in">
          {/* Glass Overlay */}
          <div
            className="absolute inset-0 bg-zinc-950/45 backdrop-blur-md transition-opacity duration-300"
            onClick={() => setEditingUser(null)}
          />

          {/* Modal Content */}
          <div className="relative w-full max-w-md overflow-hidden bg-white/95 border border-zinc-200 shadow-2xl rounded-3xl p-6 sm:p-8 flex flex-col transform scale-100 transition-all duration-300 ease-out animate-scale-up text-zinc-900">
            {/* Header */}
            <div className="mb-5 space-y-1">
              <h3 className="text-lg font-heading font-bold">
                Manage Subscription Tier
              </h3>
              <p className="text-zinc-500 text-xs truncate">
                Adjusting settings for {editingUser.email}
              </p>
            </div>

            {/* Form controls */}
            <div className="space-y-5">
              {/* Select Tier */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                  Select Subscription Tier
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {["free", "silver", "gold"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setEditTier(t);
                        if (t === "free") setEditType("none");
                        else if (editType === "none")
                          setEditType("subscription");
                      }}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold capitalize transition-all cursor-pointer ${
                        editTier === t
                          ? "bg-violet-600 border-violet-750 text-white shadow-sm shadow-violet-200"
                          : "bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Select Billing Type */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                  Select Billing Type
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { val: "none", label: "None (Free)" },
                    { val: "subscription", label: "Subscription" },
                    { val: "lifetime", label: "Lifetime" },
                  ].map((item) => {
                    const isDisabled =
                      editTier === "free" && item.val !== "none";
                    return (
                      <button
                        key={item.val}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => setEditType(item.val)}
                        className={`py-2 px-3 rounded-xl border text-[11px] font-bold transition-all ${
                          isDisabled
                            ? "opacity-30 cursor-not-allowed bg-zinc-100 border-zinc-150 text-zinc-400"
                            : editType === item.val
                              ? "bg-violet-600 border-violet-750 text-white shadow-sm shadow-violet-200 cursor-pointer"
                              : "bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Warnings if downgrade */}
            {editTier === "free" && editingUser.subscriptionTier !== "free" && (
              <div className="mt-5 p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-2.5 text-amber-800 text-[11px] leading-relaxed">
                <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                <span>
                  <strong>Warning:</strong> Downgrading will reset daily
                  transformation limits and message length boundaries to Free
                  plan quotas.
                </span>
              </div>
            )}

            {/* Actions */}
            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="flex-1 py-2.5 bg-zinc-50 border border-zinc-200 hover:bg-zinc-100 text-zinc-650 hover:text-zinc-800 font-bold text-xs rounded-xl transition-colors cursor-pointer text-center"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleSaveTier}
                className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-xl shadow-md shadow-violet-200 transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                {isPending ? "Updating..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
