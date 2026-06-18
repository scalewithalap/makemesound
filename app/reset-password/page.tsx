"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { Lock, Sparkles, Loader2, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PasswordStrength, {
  isPasswordValid,
} from "@/components/ui/password-strength";

export default function ResetPasswordPage() {
  const router = useRouter();
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  // Check that we have a valid recovery session from the email link
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setSessionReady(true);
      }
    });

    // Also check if already in a recovery session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setSessionReady(true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase.auth]);

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setError(null);

    if (!password || !confirmPassword) {
      setError("Please fill in both fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!isPasswordValid(password)) {
      setError("Please ensure your password meets all requirements.");
      return;
    }

    setLoading(true);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        setError(updateError.message);
        return;
      }

      setSuccess(true);

      // Redirect to dashboard after a brief pause
      setTimeout(() => {
        router.push("/dashboard");
      }, 2000);
    } catch (err) {
      console.error("Password reset error:", err);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-background font-sans overflow-hidden px-4 py-12 transition-colors duration-200">
      {/* Decorative background glows */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative w-full max-w-md bg-card border-2 border-border rounded-xl p-8 shadow-neo-lg transition-all duration-300">
        {/* Header */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-primary border-2 border-border flex items-center justify-center shadow-neo mb-3">
            {success ? (
              <CheckCircle className="w-6 h-6 text-primary-foreground" />
            ) : (
              <Sparkles className="w-6 h-6 text-primary-foreground" />
            )}
          </div>
          <h1 className="text-2xl font-black text-foreground">
            {success ? "Password Updated!" : "Set New Password"}
          </h1>
          <p className="text-muted-foreground text-xs font-semibold mt-1 max-w-xs">
            {success
              ? "Your password has been reset. Redirecting you to the dashboard..."
              : "Choose a strong password for your account."}
          </p>
        </div>

        {/* Success State */}
        {success && (
          <div className="mb-4 p-3 bg-emerald-50 border-2 border-emerald-500 text-emerald-700 text-xs font-bold rounded-lg shadow-sm text-center">
            Password updated successfully! Redirecting...
          </div>
        )}

        {/* Not ready / expired link state */}
        {!sessionReady && !success && (
          <div className="text-center space-y-4">
            <div className="p-3 bg-amber-50 border-2 border-amber-400 text-amber-700 text-xs font-bold rounded-lg shadow-sm">
              Waiting for recovery session. If you arrived here without clicking
              a reset link, please go back and request a new one.
            </div>
            <Button
              onClick={() => router.push("/login")}
              variant="outline"
              className="w-full font-bold"
            >
              Back to Login
            </Button>
          </div>
        )}

        {/* Reset Form */}
        {sessionReady && !success && (
          <>
            {/* Error Alert */}
            {error && (
              <div className="mb-4 p-3 bg-destructive/10 border-2 border-destructive text-destructive text-xs font-bold rounded-lg shadow-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5 text-left">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="password"
                    required
                    disabled={loading}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {/* Password Strength */}
                <PasswordStrength password={password} />
              </div>

              <div className="space-y-1.5 text-left">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="password"
                    required
                    disabled={loading}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10"
                  />
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <p className="text-[10px] text-destructive font-bold mt-1">
                    Passwords do not match
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={
                  loading ||
                  !isPasswordValid(password) ||
                  password !== confirmPassword
                }
                className="w-full h-11 font-black text-base mt-2"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Update Password"
                )}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
