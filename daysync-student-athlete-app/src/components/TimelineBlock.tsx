import { Check, Lock } from "lucide-react";
import { formatDuration, minutesToTime } from "../lib/generateDailyPlan";
import type { PlanBlock } from "../types";
import { cn } from "../utils/cn";
import { CATEGORY_META } from "./categoryMeta";

interface TimelineBlockProps {
  block: PlanBlock;
  index: number;
  completed: boolean;
  isLive: boolean;
  isPast: boolean;
  onToggle: (id: string) => void;
  isLast: boolean;
}

export default function TimelineBlock({
  block,
  index,
  completed,
  isLive,
  isPast,
  onToggle,
  isLast,
}: TimelineBlockProps) {
  const meta = CATEGORY_META[block.category];
  const wrapsMidnight = block.end >= 1440;

  return (
    <li className="relative flex gap-0" style={{ animationDelay: `${Math.min(index * 45, 400)}ms` }}>
      {/* Time gutter */}
      <div className="flex w-[52px] shrink-0 flex-col items-end pt-[18px] pr-2">
        <span
          className={cn(
            "font-mono text-[12px] font-bold leading-none tabular-nums",
            isLive ? "text-volt" : completed ? "text-mist/60" : "text-fog"
          )}
        >
          {minutesToTime(block.start)}
        </span>
        <span className="mt-1 font-mono text-[9px] font-medium leading-none tabular-nums text-mist/70">
          {minutesToTime(block.end)}
          {wrapsMidnight ? "⁺¹" : ""}
        </span>
        <span className="mt-1 rounded-md bg-panel-2 px-1 py-0.5 font-mono text-[8px] font-semibold tabular-nums text-mist">
          {formatDuration(block.durationMin)}
        </span>
      </div>

      {/* Rail */}
      <div className="relative flex w-5 shrink-0 justify-center">
        {!isLast && <span aria-hidden className="absolute top-0 h-full w-px bg-line" />}
        <span
          aria-hidden
          className={cn(
            "absolute top-[22px] h-2.5 w-2.5 rounded-full ring-4 ring-ink transition-all",
            completed ? "bg-volt" : meta.dot
          )}
        />
      </div>

      {/* Card */}
      <div className="flex-1 pb-2.5">
        <button
          onClick={() => onToggle(block.id)}
          aria-pressed={completed}
          aria-label={`${completed ? "Mark" : "Complete"} ${block.title}`}
          className={cn(
            "group relative block w-full overflow-hidden rounded-2xl border p-3 pl-3 text-left transition-all duration-200 active:scale-[0.985]",
            isLive
              ? "live-pulse border-volt/50 bg-gradient-to-br from-volt/12 via-panel to-panel shadow-[0_0_28px_-10px_rgba(215,249,75,0.35)]"
              : completed
                ? "border-line/70 bg-panel/60"
                : "border-line bg-panel hover:border-line-2",
            isPast && !completed && !isLive && "opacity-80"
          )}
        >
          {/* Top row */}
          <div className="flex items-start gap-2.5">
            <span
              className={cn(
                "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all",
                completed ? "bg-volt/15 text-volt" : meta.chip
              )}
            >
              {completed ? <Check className="h-5 w-5" strokeWidth={3} /> : meta.icon}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-1.5">
                <span
                  className={cn(
                    "text-[13px] font-bold leading-snug tracking-tight",
                    completed ? "text-mist line-through decoration-volt/50 decoration-2" : "text-white"
                  )}
                >
                  {block.title}
                </span>
                {isLive && (
                  <span className="flex items-center gap-1 rounded-full bg-volt px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-widest text-ink">
                    <span className="h-1.5 w-1.5 animate-ping rounded-full bg-ink" /> Live
                  </span>
                )}
                {block.locked && !completed && (
                  <span className="flex items-center gap-0.5 text-mist" title="Non-negotiable — rescue mode can't trim this">
                    <Lock className="h-3 w-3" />
                    <span className="text-[8px] font-bold uppercase tracking-widest">Locked</span>
                  </span>
                )}
              </span>
              {block.note && (
                <span
                  className={cn(
                    "mt-1 block text-[10px] font-medium leading-snug",
                    completed ? "text-mist/50" : "text-mist"
                  )}
                >
                  {block.note}
                </span>
              )}
            </span>

            {/* Checkbox */}
            <span
              className={cn(
                "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-200",
                completed
                  ? "border-volt bg-volt text-ink shadow-[0_0_12px_-2px_rgba(215,249,75,0.6)]"
                  : "border-line-2 text-transparent group-hover:border-volt/70"
              )}
            >
              <Check className="h-4 w-4" strokeWidth={3.5} />
            </span>
          </div>

          {/* Footer row */}
          <div className="mt-2 flex items-center justify-between gap-2 pl-[46px]">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.16em]",
                completed ? "border-line bg-panel-2 text-mist/70" : meta.badge
              )}
            >
              {meta.label}
            </span>
            <span className="font-mono text-[9px] font-semibold tabular-nums text-mist/80">
              {minutesToTime(block.start)} → {minutesToTime(block.end)} · {formatDuration(block.durationMin)}
            </span>
          </div>
        </button>
      </div>
    </li>
  );
}
