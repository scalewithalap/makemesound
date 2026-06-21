"use client";

import { useEffect, useState, useRef } from "react";
import { Flame, Star, Globe, Zap } from "lucide-react";

interface StatItemProps {
  icon: React.ComponentType<{ className?: string }>;
  targetValue: number;
  suffix: string;
  label: string;
  prefix?: string;
  duration?: number;
}

function Counter({ icon: Icon, targetValue, suffix, label, prefix = "", duration = 2000 }: StatItemProps) {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setHasStarted(true);
        }
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasStarted) return;

    let start = 0;
    const end = targetValue;
    if (start === end) return;

    const totalMiliseconds = duration;
    const incrementTime = Math.max(Math.floor(totalMiliseconds / end), 20);
    
    const timer = setInterval(() => {
      start += Math.ceil(end / (totalMiliseconds / incrementTime));
      if (start >= end) {
        clearInterval(timer);
        setCount(end);
      } else {
        setCount(start);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [hasStarted, targetValue, duration]);

  const formattedCount = count.toLocaleString();

  return (
    <div
      ref={elementRef}
      className="flex items-center gap-2.5 px-6 py-3 transition-all duration-300 hover:scale-[1.03] cursor-default"
    >
      <div className="w-9 h-9 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center text-primary shrink-0 animate-float-icon">
        <Icon className="w-4.5 h-4.5" />
      </div>
      <div className="flex flex-col text-left">
        <span className="text-lg font-black text-foreground leading-tight tracking-tight">
          {prefix}
          {formattedCount}
          {suffix}
        </span>
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {label}
        </span>
      </div>
    </div>
  );
}

export default function SocialProofBar() {
  return (
    <section className="w-full py-8 border-y border-border/40 bg-muted/5 relative overflow-hidden">
      <div className="absolute inset-0 bg-linear-to-r from-primary/2 via-violet-500/2 to-fuchsia-500/2 opacity-60 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-2 divide-y md:divide-y-0 md:divide-x divide-border/40">
          <div className="w-full md:w-auto flex justify-center py-2 md:py-0">
            <Counter
              icon={Flame}
              targetValue={12000}
              suffix="+"
              label="messages transformed"
            />
          </div>
          <div className="w-full md:w-auto flex justify-center py-2 md:py-0 md:pl-2">
            <Counter
              icon={Star}
              targetValue={49}
              prefix=""
              suffix="/50 rating"
              label="avg satisfaction"
              duration={1500}
            />
          </div>
          <div className="w-full md:w-auto flex justify-center py-2 md:py-0 md:pl-2">
            <Counter
              icon={Globe}
              targetValue={80}
              suffix="+"
              label="countries represented"
              duration={1800}
            />
          </div>
          <div className="w-full md:w-auto flex justify-center py-2 md:py-0 md:pl-2">
            <Counter
              icon={Zap}
              targetValue={400}
              prefix="< "
              suffix=" ms"
              label="response latency"
              duration={1200}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
