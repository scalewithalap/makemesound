"use client";

import React, { useState } from "react";
import { Lock, KeyRound, Loader2, Info } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import PasswordStrength, {
  isPasswordValid,
} from "@/components/ui/password-strength";
import {
  updatePassword,
  setNewPassword,
} from "@/app/dashboard/settings/actions";
import { useRouter } from "next/navigation";

interface SecuritySectionProps {
  hasPassword: boolean;
}

export default function SecuritySection({ hasPassword }: SecuritySectionProps) {
  const router = useRouter();
  const { showToast } = useToast();

  // States for change password
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPasswordVal] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async (e: React.SyntheticEvent) => {
    e.preventDefault();

    if (hasPassword && !currentPassword) {
      showToast("Please enter your current password.", "error");
      return;
    }

    if (!newPassword || !confirmPassword) {
      showToast("Please fill in all password fields.", "error");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("New passwords do not match. ❌", "error");
      return;
    }

    if (!isPasswordValid(newPassword)) {
      showToast(
        "Please ensure your new password meets all strength requirements.",
        "error",
      );
      return;
    }

    setLoading(true);

    try {
      let res;
      if (hasPassword) {
        res = await updatePassword(currentPassword, newPassword);
      } else {
        res = await setNewPassword(newPassword);
      }

      if (!res.success) {
        throw new Error(res.error || "Failed to update password");
      }

      showToast("Password updated successfully! 🔐", "success");

      // Clear fields
      setCurrentPassword("");
      setNewPasswordVal("");
      setConfirmPassword("");

      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update password.";
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b-2 border-border pb-4">
        <h3 className="text-lg font-black text-foreground">
          Security Settings
        </h3>
        <p className="text-xs text-muted-foreground font-semibold">
          Update your password and manage your account authentication.
        </p>
      </div>

      <div className="max-w-lg space-y-6">
        {!hasPassword && (
          <div className="bg-amber-100 border-2 border-border p-4 rounded-xl shadow-3xs flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-foreground font-bold">
              <span className="block font-black uppercase tracking-wider text-amber-700 mb-0.5">
                No password set
              </span>
              You are currently logged in via an external provider (OAuth).
              Setting a password will allow you to sign in with your email
              address as well as your social account.
            </div>
          </div>
        )}

        <form onSubmit={handleUpdatePassword} className="space-y-4">
          {hasPassword && (
            <div className="space-y-1.5">
              <label
                htmlFor="currentPassword"
                className="text-[10px] font-black uppercase tracking-wider text-foreground block"
              >
                Current Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  id="currentPassword"
                  type="password"
                  required
                  disabled={loading}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2 rounded-lg border-2 border-border bg-background text-foreground font-bold text-sm focus:outline-none focus:ring-0 focus:border-violet-650 transition-colors shadow-neo"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="newPassword"
              className="text-[10px] font-black uppercase tracking-wider text-foreground block"
            >
              {hasPassword ? "New Password" : "Set Password"}
            </label>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                id="newPassword"
                type="password"
                required
                disabled={loading}
                value={newPassword}
                onChange={(e) => setNewPasswordVal(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2 rounded-lg border-2 border-border bg-background text-foreground font-bold text-sm focus:outline-none focus:ring-0 focus:border-violet-650 transition-colors shadow-neo"
              />
            </div>
            {/* Password Strength Indicator */}
            {newPassword && <PasswordStrength password={newPassword} />}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="confirmPassword"
              className="text-[10px] font-black uppercase tracking-wider text-foreground block"
            >
              Confirm {hasPassword ? "New Password" : "Password"}
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                id="confirmPassword"
                type="password"
                required
                disabled={loading}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-3.5 py-2 rounded-lg border-2 border-border bg-background text-foreground font-bold text-sm focus:outline-none focus:ring-0 focus:border-violet-650 transition-colors shadow-neo"
              />
            </div>
            {confirmPassword && newPassword !== confirmPassword && (
              <p className="text-[10px] text-destructive font-black mt-1">
                Passwords do not match
              </p>
            )}
          </div>

          <div className="pt-2">
            <Button
              type="submit"
              disabled={
                loading ||
                !newPassword ||
                !confirmPassword ||
                newPassword !== confirmPassword ||
                !isPasswordValid(newPassword) ||
                (hasPassword && !currentPassword)
              }
              className="w-full sm:w-auto font-black px-6 border-2 border-border shadow-neo transition-all duration-200"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : hasPassword ? (
                "Update Password"
              ) : (
                "Set Password"
              )}
            </Button>
          </div>
        </form>

        <div className="border-t-2 border-border/10 pt-4 mt-6">
          <h4 className="text-xs font-black text-foreground mb-1">
            Active Sessions
          </h4>
          <p className="text-[11px] text-muted-foreground font-bold leading-normal">
            Your sessions are managed securely by Supabase. If you change your
            password, you will be automatically signed out of all other active
            sessions and devices for your security.
          </p>
        </div>
      </div>
    </div>
  );
}
