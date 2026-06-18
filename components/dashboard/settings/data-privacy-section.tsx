"use client";

import React, { useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Download, Trash2, AlertTriangle, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import {
  exportUserData,
  deleteAccount,
} from "@/app/dashboard/settings/actions";
import { useRouter } from "next/navigation";

export default function DataPrivacySection() {
  const router = useRouter();
  const { showToast } = useToast();
  const [exporting, setExporting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await exportUserData();
      if (!res.success) {
        throw new Error(res.error || "Failed to gather user data");
      }

      // Create a blob and trigger download
      const blob = new Blob([JSON.stringify(res.data, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `makemesound-user-data-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showToast("Data export downloaded! 📁", "success");
    } catch (err) {
      console.error(err);
      const message =
        err instanceof Error ? err.message : "Failed to export data.";
      showToast(message, "error");
    } finally {
      setExporting(false);
    }
  };

  const handleDeleteAccount = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (confirmText !== "DELETE MY ACCOUNT") {
      showToast("Please type the confirmation phrase exactly.", "error");
      return;
    }

    setDeleting(true);
    try {
      const res = await deleteAccount(confirmText);
      if (!res.success) {
        throw new Error(res.error || "Failed to delete account");
      }

      showToast("Your account has been deleted. Goodbye! 👋", "success");

      // Sign out session locally
      await supabase.auth.signOut();

      // Redirect to home page
      router.push("/");
    } catch (err) {
      console.error(err);
      const message =
        err instanceof Error ? err.message : "Failed to delete account.";
      showToast(message, "error");
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b-2 border-border pb-4">
        <h3 className="text-lg font-black text-foreground">Data & Privacy</h3>
        <p className="text-xs text-muted-foreground font-semibold">
          Export your personal workspace data or permanently delete your
          account.
        </p>
      </div>

      <div className="max-w-lg space-y-6">
        {/* Data Export Box */}
        <div className="border-2 border-border rounded-xl bg-white shadow-neo p-5 space-y-4">
          <div>
            <h4 className="text-sm font-black text-foreground">
              Export Account Data
            </h4>
            <p className="text-[11px] text-muted-foreground font-bold leading-normal mt-1">
              Download a structured JSON file containing all your conversations,
              message transformation history, templates, favorites, streak
              history, and profile data.
            </p>
          </div>
          <Button
            onClick={handleExport}
            disabled={exporting}
            className="w-full sm:w-auto font-black px-6 border-2 border-border shadow-neo"
          >
            {exporting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Gathering Data...
              </>
            ) : (
              <>
                <Download className="w-4 h-4 mr-2" />
                Download My Data (JSON)
              </>
            )}
          </Button>
        </div>

        {/* Account Deletion Box */}
        <div className="border-2 border-border rounded-xl bg-white shadow-neo overflow-hidden">
          <div className="bg-rose-50 border-b-2 border-border/10 p-5">
            <div className="flex gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-black text-rose-750">
                  Danger Zone
                </h4>
                <p className="text-[11px] text-rose-600 font-bold leading-normal mt-1">
                  Permanently delete your account and all associated data. This
                  action is immediate and cannot be undone.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 space-y-4">
            {!showDeleteConfirm ? (
              <Button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="w-full bg-rose-500 hover:bg-rose-600 text-white font-black px-6 border-2 border-border shadow-neo"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete My Account
              </Button>
            ) : (
              <form
                onSubmit={handleDeleteAccount}
                className="space-y-4 animate-scale-up text-left"
              >
                <div className="p-3 bg-rose-50 text-rose-650 border border-rose-200 text-[10px] font-bold rounded-lg leading-relaxed">
                  ⚠️ This will delete your profile, transformations history,
                  templates, streaks, active subscriptions, and logins. There is
                  no way to recover this data.
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="confirmInput"
                    className="text-[10px] font-black uppercase tracking-wider text-foreground block"
                  >
                    Type{" "}
                    <span className="text-rose-600 font-monoSelect bg-rose-50 px-1 border border-rose-200">
                      DELETE MY ACCOUNT
                    </span>{" "}
                    to confirm:
                  </label>
                  <input
                    id="confirmInput"
                    type="text"
                    required
                    disabled={deleting}
                    value={confirmText}
                    onChange={(e) => setConfirmText(e.target.value)}
                    placeholder="DELETE MY ACCOUNT"
                    className="w-full px-3.5 py-2 rounded-lg border-2 border-border bg-background text-foreground font-bold text-sm focus:outline-none focus:border-rose-500 transition-colors shadow-neo"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    type="submit"
                    disabled={deleting || confirmText !== "DELETE MY ACCOUNT"}
                    className="w-full sm:w-auto bg-rose-500 hover:bg-rose-600 text-white font-black px-6 border-2 border-border shadow-neo"
                  >
                    {deleting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Deleting Account...
                      </>
                    ) : (
                      "Confirm Deletion"
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={deleting}
                    onClick={() => {
                      setShowDeleteConfirm(false);
                      setConfirmText("");
                    }}
                    className="w-full sm:w-auto font-bold border-2 border-border shadow-3xs"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
