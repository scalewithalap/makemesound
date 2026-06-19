import {
  Angry,
  HeartHandshake,
  Crown,
  Glasses,
  Heart,
  Flame,
  Laugh,
  Eye,
  Target,
  Handshake,
  Briefcase,
  Skull,
  Sun,
  HandHeart,
  Scale,
} from "lucide-react";

/**
 * Maps lowercase emoji keys (from ToneGroup.emoji) to their Lucide icon components.
 * Used across workspace, modals, and any UI that renders tone group icons.
 */
export const TONE_ICONS: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  angry: Angry,
  hearthandshake: HeartHandshake,
  crown: Crown,
  glasses: Glasses,
  heart: Heart,
  flame: Flame,
  laugh: Laugh,
  eye: Eye,
  target: Target,
  handshake: Handshake,
  briefcase: Briefcase,
  skull: Skull,
  sun: Sun,
  handheart: HandHeart,
  scale: Scale,
};

/**
 * Tailwind text color classes for each tone icon (light + dark mode).
 */
export const TONE_ICON_COLORS: Record<string, string> = {
  angry: "text-rose-500 dark:text-rose-400",
  hearthandshake: "text-emerald-500 dark:text-emerald-400",
  crown: "text-amber-500 dark:text-amber-400",
  glasses: "text-blue-500 dark:text-blue-400",
  heart: "text-pink-500 dark:text-pink-400",
  flame: "text-orange-500 dark:text-orange-400",
  laugh: "text-yellow-500 dark:text-yellow-400",
  eye: "text-violet-500 dark:text-violet-400",
  target: "text-red-500 dark:text-red-400",
  handshake: "text-cyan-500 dark:text-cyan-400",
  briefcase: "text-indigo-500 dark:text-indigo-400",
  skull: "text-zinc-500 dark:text-zinc-400",
  sun: "text-amber-500 dark:text-amber-400",
  handheart: "text-pink-500 dark:text-pink-400",
  scale: "text-purple-500 dark:text-purple-400",
};

/**
 * Tailwind background + border classes for tone icon containers (light + dark mode).
 */
export const TONE_CONTAINER_COLORS: Record<string, string> = {
  angry:
    "bg-rose-50 border-rose-100 dark:bg-rose-950/20 dark:border-rose-900/30",
  hearthandshake:
    "bg-emerald-50 border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-900/30",
  crown:
    "bg-amber-50 border-amber-100 dark:bg-amber-950/20 dark:border-amber-900/30",
  glasses:
    "bg-blue-50 border-blue-100 dark:bg-blue-950/20 dark:border-blue-900/30",
  heart:
    "bg-pink-50 border-pink-100 dark:bg-pink-950/20 dark:border-pink-900/30",
  flame:
    "bg-orange-50 border-orange-100 dark:bg-orange-950/20 dark:border-orange-900/30",
  laugh:
    "bg-yellow-50 border-yellow-100 dark:bg-yellow-950/20 dark:border-yellow-900/30",
  eye: "bg-violet-50 border-violet-100 dark:bg-violet-950/20 dark:border-violet-900/30",
  target:
    "bg-red-50 border-red-100 dark:bg-red-950/20 dark:border-red-900/30",
  handshake:
    "bg-cyan-50 border-cyan-100 dark:bg-cyan-950/20 dark:border-cyan-900/30",
  briefcase:
    "bg-indigo-50 border-indigo-100 dark:bg-indigo-950/20 dark:border-indigo-900/30",
  skull:
    "bg-zinc-50 border-zinc-150 dark:bg-zinc-950/20 dark:border-zinc-900/30",
  sun: "bg-amber-50 border-amber-100 dark:bg-amber-950/20 dark:border-amber-900/30",
  handheart:
    "bg-pink-50 border-pink-100 dark:bg-pink-950/20 dark:border-pink-900/30",
  scale:
    "bg-purple-50 border-purple-100 dark:bg-purple-950/20 dark:border-purple-900/30",
};
