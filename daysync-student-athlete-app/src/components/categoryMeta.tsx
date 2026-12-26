import type { ReactNode } from "react";
import {
  Armchair,
  Bus,
  Droplets,
  Dumbbell,
  GraduationCap,
  MoonStar,
  NotebookPen,
  Sunrise,
  UtensilsCrossed,
  Zap,
} from "lucide-react";
import type { BlockCategory } from "../types";

export interface CategoryMeta {
  label: string;
  icon: ReactNode;
  /** badge classes */
  badge: string;
  /** icon chip classes */
  chip: string;
  /** rail dot classes */
  dot: string;
  /** hex for glows */
  hex: string;
}

const ICON = "h-4 w-4";

export const CATEGORY_META: Record<BlockCategory, CategoryMeta> = {
  morning: {
    label: "Morning",
    icon: <Sunrise className={ICON} />,
    badge: "border-amber-300/30 bg-amber-300/10 text-amber-300",
    chip: "bg-amber-300/12 text-amber-300",
    dot: "bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.6)]",
    hex: "#fcd34d",
  },
  commute: {
    label: "Commute",
    icon: <Bus className={ICON} />,
    badge: "border-sky-400/30 bg-sky-400/10 text-sky-400",
    chip: "bg-sky-400/12 text-sky-400",
    dot: "bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.6)]",
    hex: "#38bdf8",
  },
  school: {
    label: "School",
    icon: <GraduationCap className={ICON} />,
    badge: "border-blue-400/30 bg-blue-400/10 text-blue-400",
    chip: "bg-blue-400/12 text-blue-400",
    dot: "bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.6)]",
    hex: "#60a5fa",
  },
  training: {
    label: "Training",
    icon: <Dumbbell className={ICON} />,
    badge: "border-volt/40 bg-volt/10 text-volt",
    chip: "bg-volt/12 text-volt",
    dot: "bg-volt shadow-[0_0_10px_rgba(215,249,75,0.7)]",
    hex: "#d7f94b",
  },
  homework: {
    label: "Homework",
    icon: <NotebookPen className={ICON} />,
    badge: "border-violet-400/30 bg-violet-400/10 text-violet-300",
    chip: "bg-violet-400/12 text-violet-300",
    dot: "bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.6)]",
    hex: "#a78bfa",
  },
  recovery: {
    label: "Recovery",
    icon: <Droplets className={ICON} />,
    badge: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    chip: "bg-emerald-400/12 text-emerald-300",
    dot: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]",
    hex: "#34d399",
  },
  meal: {
    label: "Fuel",
    icon: <UtensilsCrossed className={ICON} />,
    badge: "border-orange-400/30 bg-orange-400/10 text-orange-300",
    chip: "bg-orange-400/12 text-orange-300",
    dot: "bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.6)]",
    hex: "#fb923c",
  },
  transition: {
    label: "Kit-Prep",
    icon: <Zap className={ICON} />,
    badge: "border-yellow-200/30 bg-yellow-200/10 text-yellow-200",
    chip: "bg-yellow-200/12 text-yellow-200",
    dot: "bg-yellow-200 shadow-[0_0_8px_rgba(254,240,138,0.6)]",
    hex: "#fef08a",
  },
  free: {
    label: "Free",
    icon: <Armchair className={ICON} />,
    badge: "border-zinc-400/30 bg-zinc-400/10 text-zinc-300",
    chip: "bg-zinc-400/12 text-zinc-300",
    dot: "bg-zinc-400",
    hex: "#a1a1aa",
  },
  sleep: {
    label: "Sleep",
    icon: <MoonStar className={ICON} />,
    badge: "border-indigo-400/30 bg-indigo-400/10 text-indigo-300",
    chip: "bg-indigo-400/12 text-indigo-300",
    dot: "bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.6)]",
    hex: "#818cf8",
  },
};
