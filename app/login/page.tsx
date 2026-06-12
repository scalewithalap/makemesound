"use client";

import React, { useState, useTransition } from "react";
import { loginWithEmail, signupWithEmail, loginWithProvider } from "./actions";
import {
  Mail,
  Lock,
  Sparkles,
  Loader2,
  MessageSquare,
  Facebook,
} from "lucide-react";

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!email || !password) {
      setError("Please fill in all fields.");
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

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-zinc-950 font-sans overflow-hidden px-4">
      {/* Decorative background glows */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-violet-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Container */}
      <div className="relative w-full max-w-md bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-2xl p-8 shadow-2xl transition-all duration-300">
        {/* Logo and Brand */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-linear-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/20 mb-3">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold bg-linear-to-r from-zinc-50 via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
            {process.env.NEXT_PUBLIC_APP_NAME}
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Transform your text drafts into any voice or tone instantly.
          </p>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-2 p-1 bg-zinc-950/80 border border-zinc-800/60 rounded-xl mb-6">
          <button
            onClick={() => {
              setActiveTab("login");
              setError(null);
              setSuccess(null);
            }}
            className={`py-2 text-sm font-medium rounded-lg transition-all ${
              activeTab === "login"
                ? "bg-zinc-800 text-zinc-100 shadow"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => {
              setActiveTab("signup");
              setError(null);
              setSuccess(null);
            }}
            className={`py-2 text-sm font-medium rounded-lg transition-all ${
              activeTab === "signup"
                ? "bg-zinc-800 text-zinc-100 shadow"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Status Alerts */}
        {error && (
          <div className="mb-4 p-3 bg-red-950/50 border border-red-800/40 rounded-xl text-red-400 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 bg-emerald-950/50 border border-emerald-800/40 rounded-xl text-emerald-400 text-sm">
            {success}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="email"
                required
                disabled={isPending}
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-violet-500 rounded-xl py-2.5 pl-10 pr-4 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm disabled:opacity-50"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="password"
                required
                disabled={isPending}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-zinc-950/80 border border-zinc-800 focus:border-violet-500 rounded-xl py-2.5 pl-10 pr-4 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-all text-sm disabled:opacity-50"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full h-11 bg-linear-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-medium rounded-xl shadow-lg shadow-violet-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:pointer-events-none"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : activeTab === "login" ? (
              "Sign In"
            ) : (
              "Create Account"
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-800/80" />
          </div>
          <span className="relative bg-zinc-900 px-3 text-xs font-medium text-zinc-500 uppercase tracking-wider">
            Or continue with
          </span>
        </div>

        {/* Social Logins */}
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            disabled={isPending}
            onClick={() => handleOAuth("google")}
            className="flex items-center justify-center h-10 bg-zinc-950/80 border border-zinc-800 hover:bg-zinc-850 hover:border-zinc-700 text-zinc-300 hover:text-white rounded-xl transition-all disabled:opacity-50"
            title="Sign in with Google"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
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
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={() => handleOAuth("facebook")}
            className="flex items-center justify-center h-10 bg-zinc-950/80 border border-zinc-800 hover:bg-zinc-850 hover:border-zinc-700 text-blue-500 hover:text-blue-400 rounded-xl transition-all disabled:opacity-50"
            title="Sign in with Facebook"
          >
            <Facebook className="w-5 h-5 fill-current" />
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={() => handleOAuth("discord")}
            className="flex items-center justify-center h-10 bg-zinc-950/80 border border-zinc-800 hover:bg-zinc-850 hover:border-zinc-700 text-indigo-500 hover:text-indigo-400 rounded-xl transition-all disabled:opacity-50"
            title="Sign in with Discord"
          >
            <MessageSquare className="w-5 h-5 fill-current" />
          </button>
        </div>
      </div>
    </div>
  );
}
