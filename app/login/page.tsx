"use client";

import React, { useState, useTransition, useActionState } from "react";
import {
  loginWithEmail,
  signupWithEmail,
  loginWithProvider,
  resetPassword,
} from "./actions";
import {
  Mail,
  Lock,
  Sparkles,
  Loader2,
  MessageSquare,
  ArrowLeft,
} from "lucide-react";

function FacebookIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PasswordStrength, {
  isPasswordValid,
} from "@/components/ui/password-strength";

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Forgot password state
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetState, resetAction, isResetPending] = useActionState(
    resetPassword,
    null,
  );

  const handleSubmit = (e: React.SyntheticEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email || !password) {
      setError("Please fill in all fields.");
      return;
    }

    // Block signup if password doesn't meet requirements
    if (activeTab === "signup" && !isPasswordValid(password)) {
      setError("Please ensure your password meets all requirements.");
      return;
    }

    startTransition(async () => {
      const formData = new FormData();
      formData.append("email", email);
      formData.append("password", password);

      if (activeTab === "login") {
        const result = await loginWithEmail(null, formData);
        if (result?.error) {
          setError(result.error);
        }
      } else {
        const result = await signupWithEmail(null, formData);
        if (result?.error) {
          setError(result.error);
        } else if (result?.success) {
          setSuccess(result.success);
          // Clear form on successful signup
          setEmail("");
          setPassword("");
        }
      }
    });
  };

  const handleOAuth = (provider: "google" | "facebook" | "discord") => {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const result = await loginWithProvider(provider);
      if (result?.error) {
        setError(result.error);
      }
    });
  };

  // Forgot Password View
  if (showForgotPassword) {
    return (
      <div className="relative min-h-screen w-full flex items-center justify-center bg-background font-sans overflow-hidden px-4 py-12 transition-colors duration-200">
        {/* Decorative background glows */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative w-full max-w-md bg-card border-2 border-border rounded-xl p-8 shadow-neo-lg transition-all duration-300">
          {/* Header */}
          <div className="flex flex-col items-center mb-8 text-center">
            <div className="w-12 h-12 rounded-xl bg-primary border-2 border-border flex items-center justify-center shadow-neo mb-3">
              <Lock className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-black text-foreground">
              Reset Password
            </h1>
            <p className="text-muted-foreground text-xs font-semibold mt-1 max-w-xs">
              Enter your email address and we&apos;ll send you a link to reset
              your password.
            </p>
          </div>

          {/* Status Alerts */}
          {resetState?.error && (
            <div className="mb-4 p-3 bg-destructive/10 border-2 border-destructive text-destructive text-xs font-bold rounded-lg shadow-sm">
              {resetState.error}
            </div>
          )}
          {resetState?.success && (
            <div className="mb-4 p-3 bg-emerald-50 border-2 border-emerald-500 text-emerald-700 text-xs font-bold rounded-lg shadow-sm">
              {resetState.success}
            </div>
          )}

          {/* Reset Form */}
          <form action={resetAction} className="space-y-4 mb-6">
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="email"
                  name="email"
                  required
                  disabled={isResetPending}
                  placeholder="you@company.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isResetPending || !resetEmail.trim()}
              className="w-full h-11 font-black text-base mt-2"
            >
              {isResetPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Send Reset Link"
              )}
            </Button>
          </form>

          {/* Back to Login */}
          <button
            onClick={() => {
              setShowForgotPassword(false);
              setResetEmail("");
            }}
            className="flex items-center gap-1.5 mx-auto text-xs text-muted-foreground hover:text-foreground font-bold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex bg-background font-sans transition-colors duration-200 relative">
      {/* Left panel: Value Prop & Image (visible on md+) */}
      <div className="hidden md:flex md:w-[45%] lg:w-[50%] relative overflow-hidden flex-col justify-between p-12 text-white bg-slate-950">
        {/* Background Image with Dark Glass Gradient Overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.pexels.com/photos/3772514/pexels-photo-3772514.jpeg?auto=compress&cs=tinysrgb&w=800"
            alt="Person smiling at phone"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-linear-to-t from-slate-950 via-slate-950/80 to-slate-900/90 z-10" />
        </div>

        {/* Brand Logo */}
        <div className="relative z-20 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary border border-primary/20 flex items-center justify-center shadow-md">
            <Sparkles className="w-4.5 h-4.5 text-primary-foreground" />
          </div>
          <span className="font-extrabold text-base text-white">
            MakeMeSound
          </span>
        </div>

        {/* Value Prop Bullet Points */}
        <div className="relative z-20 my-auto max-w-md">
          <h2 className="text-3xl sm:text-4xl font-black mb-8 leading-tight tracking-tight">
            Your words, <br />
            perfectly delivered.
          </h2>
          <div className="space-y-6">
            <div className="flex items-start gap-3.5">
              <div className="w-6 h-6 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-white/95">6 tone presets</h4>
                <p className="text-xs text-white/60 font-semibold leading-relaxed mt-0.5">
                  Polite, flirty, casual, diplomatic, romantic, or direct — instantly.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <div className="w-6 h-6 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-white/95">Instant transformation</h4>
                <p className="text-xs text-white/60 font-semibold leading-relaxed mt-0.5">
                  Copy-paste draft transformation at speed under 400ms.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3.5">
              <div className="w-6 h-6 rounded-md bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 mt-0.5">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-white/95">Free forever plan</h4>
                <p className="text-xs text-white/60 font-semibold leading-relaxed mt-0.5">
                  Test and use standard filters with zero credit cards required.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Mini Testimonial Quote */}
        <div className="relative z-20 p-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md max-w-md">
          <p className="text-xs font-semibold leading-relaxed italic text-white/80">
            "I used to spend 15 minutes rewriting every client email to not sound too blunt. Now I paste, tap 'Polite,' and it's done in 3 seconds. My team literally asked what changed."
          </p>
          <div className="flex items-center gap-2.5 mt-3">
            <span className="text-[10px] font-black text-white">Sarah J.</span>
            <span className="text-[9px] text-white/50">•</span>
            <span className="text-[9px] text-white/50">Product Manager</span>
          </div>
        </div>
      </div>

      {/* Right panel: Form Content */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 relative overflow-hidden bg-background">
        {/* Background glows (Right side) */}
        <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="relative w-full max-w-md bg-card border border-border/40 rounded-2xl p-8 shadow-neo-lg transition-all duration-300">
          {/* Logo and Brand */}
          <div className="flex flex-col items-center mb-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-primary border border-primary/20 flex items-center justify-center shadow-neo mb-3 md:hidden">
              <Sparkles className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-black text-foreground">
              {process.env.NEXT_PUBLIC_APP_NAME}
            </h1>
            <p className="text-xs font-semibold text-primary mt-1.5 bg-primary/5 px-2.5 py-1 rounded-full border border-primary/10">
              Join 12,000+ people who write with confidence
            </p>
          </div>

          {/* Tab Selection */}
          <Tabs
            value={activeTab}
            onValueChange={(val) => {
              setActiveTab(val as "login" | "signup");
              setError(null);
              setSuccess(null);
              setPassword("");
            }}
            className="mb-6 w-full"
          >
            <TabsList
              variant="full"
              className="h-auto p-0.5 bg-transparent border-0 gap-1.5"
            >
              <TabsTrigger
                value="login"
                className="flex-1 font-bold text-xs uppercase tracking-wider py-2"
              >
                Sign In
              </TabsTrigger>
              <TabsTrigger
                value="signup"
                className="flex-1 font-bold text-xs uppercase tracking-wider py-2"
              >
                Sign Up
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {/* Status Alerts */}
          {error && (
            <div className="mb-4 p-3 bg-destructive/10 border-2 border-destructive text-destructive text-xs font-bold rounded-lg shadow-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="mb-4 p-3 bg-emerald-50 border-2 border-emerald-500 text-emerald-700 text-xs font-bold rounded-lg shadow-sm">
              {success}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 mb-6">
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="email"
                  required
                  disabled={isPending}
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block">
                  Password
                </label>
                {activeTab === "login" && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotPassword(true);
                      setResetEmail(email);
                      setError(null);
                      setSuccess(null);
                    }}
                    className="text-[10px] font-bold text-primary hover:text-primary/80 transition-colors cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="password"
                  required
                  disabled={isPending}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Password Strength on Signup */}
              {activeTab === "signup" && <PasswordStrength password={password} />}
            </div>

            <Button
              type="submit"
              disabled={
                isPending ||
                (activeTab === "signup" &&
                  password.length > 0 &&
                  !isPasswordValid(password))
              }
              className="w-full h-11 font-black text-base mt-2 cursor-pointer"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : activeTab === "login" ? (
                "Sign In"
              ) : (
                "Start Transforming — Free"
              )}
            </Button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center justify-center my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t-2 border-border/10" />
            </div>
            <span className="relative bg-card px-3 text-[10px] font-black text-muted-foreground uppercase tracking-wider">
              Or continue with
            </span>
          </div>

          {/* Social Logins */}
          <div className="grid grid-cols-3 gap-3">
            <Button
              type="button"
              disabled={isPending}
              onClick={() => handleOAuth("google")}
              variant="outline"
              className="flex items-center justify-center h-10 cursor-pointer"
              title="Sign in with Google"
            >
              <svg
                className="w-5 h-5 shrink-0"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  fill="#EA4335"
                />
              </svg>
            </Button>

            <Button
              type="button"
              disabled={isPending}
              onClick={() => handleOAuth("facebook")}
              variant="outline"
              className="flex items-center justify-center h-10 text-blue-600 hover:text-blue-700 cursor-pointer"
              title="Sign in with Facebook"
            >
              <FacebookIcon className="w-5 h-5 fill-current shrink-0" />
            </Button>

            <Button
              type="button"
              disabled={isPending}
              onClick={() => handleOAuth("discord")}
              variant="outline"
              className="flex items-center justify-center h-10 text-indigo-600 hover:text-indigo-700 cursor-pointer"
              title="Sign in with Discord"
            >
              <MessageSquare className="w-5 h-5 fill-current shrink-0" />
            </Button>
          </div>

          {/* Trust Badges */}
          <div className="flex items-center justify-center gap-4 mt-6 text-[9px] font-black text-muted-foreground uppercase tracking-widest">
            <span>🔒 Secured by Supabase</span>
            <span>•</span>
            <span>No credit card needed</span>
          </div>
        </div>
      </div>
    </div>
  );
}
