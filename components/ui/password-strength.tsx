"use client";

import React from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface PasswordStrengthProps {
  password: string;
}

interface Requirement {
  label: string;
  met: boolean;
}

function getRequirements(password: string): Requirement[] {
  return [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "One uppercase letter", met: /[A-Z]/.test(password) },
    { label: "One lowercase letter", met: /[a-z]/.test(password) },
    { label: "One number", met: /[0-9]/.test(password) },
  ];
}

function getStrength(requirements: Requirement[]): {
  score: number;
  label: string;
  color: string;
} {
  const metCount = requirements.filter((r) => r.met).length;
  if (metCount === 0) return { score: 0, label: "", color: "" };
  if (metCount <= 1)
    return { score: 25, label: "Weak", color: "bg-destructive" };
  if (metCount <= 2)
    return { score: 50, label: "Fair", color: "bg-amber-500" };
  if (metCount <= 3)
    return { score: 75, label: "Good", color: "bg-primary" };
  return { score: 100, label: "Strong", color: "bg-emerald-500" };
}

export function isPasswordValid(password: string): boolean {
  return getRequirements(password).every((r) => r.met);
}

export default function PasswordStrength({ password }: PasswordStrengthProps) {
  const requirements = getRequirements(password);
  const strength = getStrength(requirements);

  if (!password) return null;

  return (
    <div className="space-y-2.5 mt-2 animate-in fade-in-0 slide-in-from-top-1 duration-200">
      {/* Strength Bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-wider">
            Password Strength
          </span>
          <span
            className={cn(
              "text-[10px] font-black uppercase tracking-wider",
              strength.score <= 25 && "text-destructive",
              strength.score === 50 && "text-amber-500",
              strength.score === 75 && "text-primary",
              strength.score === 100 && "text-emerald-500"
            )}
          >
            {strength.label}
          </span>
        </div>
        <div className="h-1.5 bg-muted rounded-full overflow-hidden border border-border">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500 ease-out",
              strength.color
            )}
            style={{ width: `${strength.score}%` }}
          />
        </div>
      </div>

      {/* Requirements Checklist */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-1">
        {requirements.map((req) => (
          <div
            key={req.label}
            className={cn(
              "flex items-center gap-1.5 text-[10px] font-semibold transition-colors duration-200",
              req.met ? "text-emerald-600" : "text-muted-foreground"
            )}
          >
            {req.met ? (
              <Check className="w-3 h-3 shrink-0" />
            ) : (
              <X className="w-3 h-3 shrink-0" />
            )}
            <span>{req.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
