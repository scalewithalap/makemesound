"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Zap,
  Award,
} from "lucide-react";

export default function CheckoutSuccessPage() {
  const router = useRouter();
  const [countdown, setCountdown] = useState(10);

  // 1. Confetti Animation Canvas
  useEffect(() => {
    const canvas = document.getElementById(
      "confetti-canvas",
    ) as HTMLCanvasElement;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const colors = ["#8B5CF6", "#F59E0B", "#10B981", "#EC4899", "#3B82F6"];
    const particles = Array.from({ length: 120 }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height - height - 20,
      r: Math.random() * 5 + 3,
      d: Math.random() * height,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.random() * 10 - 5,
      tiltAngleIncremental: Math.random() * 0.05 + 0.02,
      tiltAngle: 0,
    }));

    function draw() {
      ctx!.clearRect(0, 0, width, height);
      particles.forEach((p, idx) => {
        p.tiltAngle += p.tiltAngleIncremental;
        p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2.5;
        p.tilt = Math.sin(p.tiltAngle - idx / 3) * 12;

        if (p.y > height) {
          p.x = Math.random() * width;
          p.y = -20;
          p.tilt = Math.random() * 10 - 5;
        }

        ctx!.beginPath();
        ctx!.lineWidth = p.r;
        ctx!.strokeStyle = p.color;
        ctx!.moveTo(p.x + p.tilt + p.r / 2, p.y);
        ctx!.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
        ctx!.stroke();
      });

      animationFrameId = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // 2. Auto-redirect Countdown
  useEffect(() => {
    if (countdown <= 0) {
      router.push("/dashboard");
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, router]);

  const features = [
    {
      icon: ShieldCheck,
      title: "Increased Limits",
      desc: "Enjoy higher daily translation quotas.",
    },
    {
      icon: Zap,
      title: "Longer Drafts",
      desc: "Translate larger texts with increased character bounds.",
    },
    {
      icon: Award,
      title: "Premium AI Voice Models",
      desc: "Access smarter, more polished tone conversions.",
    },
  ];

  return (
    <div className="relative min-h-screen bg-background text-foreground font-sans overflow-hidden flex flex-col justify-between">
      {/* Confetti Overlay */}
      <canvas
        id="confetti-canvas"
        className="absolute inset-0 pointer-events-none z-0"
      />

      {/* Decorative Neo shapes */}
      <div className="absolute top-12 left-12 w-20 h-20 bg-amber-300 border-2 border-border shadow-neo rounded-xl rotate-6 hidden md:block" />
      <div className="absolute bottom-20 right-16 w-24 h-12 bg-emerald-300 border-2 border-border shadow-neo rounded-xl -rotate-12 hidden md:block" />

      {/* Header */}
      <header className="relative z-10 w-full max-w-5xl mx-auto px-6 h-20 flex items-center justify-between border-b-2 border-border">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary border-2 border-border flex items-center justify-center shadow-neo">
            <Sparkles className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-extrabold text-sm tracking-tight text-foreground">
            {process.env.NEXT_PUBLIC_APP_NAME || "Make Me Sound"}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center max-w-lg mx-auto px-6 py-10 text-center space-y-6">
        {/* Success Card */}
        <div className="w-full bg-white border-2 border-border rounded-2xl p-6 sm:p-8 shadow-neo space-y-5">
          {/* Success Badge */}
          <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 border-2 border-border flex items-center justify-center text-emerald-600 shadow-neo-sm animate-bounce">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-black text-foreground uppercase tracking-wide">
              Payment Successful!
            </h1>
            <p className="text-xs text-muted-foreground font-semibold leading-relaxed max-w-sm mx-auto">
              Thank you for upgrading! Your subscription tier has been
              activated. Head back to your workspace to start translating.
            </p>
          </div>

          {/* Included Features List */}
          <div className="border-t-2 border-border/10 pt-4 space-y-3 text-left">
            <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider block">
              What&apos;s now unlocked:
            </span>
            <div className="space-y-2.5">
              {features.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={idx}
                    className="flex gap-2.5 items-start p-2.5 rounded-xl bg-muted/20 border-2 border-border shadow-3xs"
                  >
                    <div className="p-1 bg-white border border-border rounded-lg text-violet-650 shrink-0 mt-0.5 shadow-3xs">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-[11px] font-black uppercase text-foreground leading-none mb-0.5">
                        {feat.title}
                      </h4>
                      <p className="text-[10px] text-muted-foreground font-semibold leading-normal">
                        {feat.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CTA & Auto-redirect Countdown */}
          <div className="pt-2 space-y-3">
            <button
              onClick={() => router.push("/dashboard")}
              className="w-full py-2.5 rounded-lg bg-violet-650 hover:bg-violet-750 text-white font-black text-xs uppercase tracking-wider transition-all border-2 border-border shadow-neo hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-[10px] text-muted-foreground font-bold flex items-center justify-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-violet-650 animate-ping shrink-0" />
              Redirecting you automatically in{" "}
              <span className="font-black font-mono text-zinc-800 text-xs bg-muted px-1.5 border border-border rounded">
                {countdown}s
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-5xl mx-auto px-6 py-6 border-t-2 border-border text-muted-foreground text-[10px] font-bold uppercase tracking-wider flex items-center justify-between">
        <p>
          &copy; {new Date().getFullYear()}{" "}
          {process.env.NEXT_PUBLIC_APP_NAME || "Make Me Sound"}.
        </p>
      </footer>
    </div>
  );
}
