import type { ReactNode } from "react";
import { cn } from "../utils/cn";

/* ---------- Section label ---------- */
export function FieldLabel({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="mb-1.5 flex items-end justify-between gap-3">
      <label className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mist">{children}</label>
      {hint && <span className="text-[10px] font-medium text-fog/50">{hint}</span>}
    </div>
  );
}

/* ---------- Dark time picker field ---------- */
export function TimeField({
  value,
  onChange,
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  ariaLabel?: string;
}) {
  return (
    <div className="group relative min-w-0">
      <input
        type="time"
        value={value}
        aria-label={ariaLabel}
        onChange={(e) => onChange(e.target.value)}
        className="h-14 w-full min-w-0 cursor-pointer rounded-2xl border border-line bg-panel-2 px-3 font-mono text-base font-semibold tracking-wider text-white outline-none transition-all duration-200 hover:border-line-2 focus:border-volt focus:bg-panel-3 sm:px-4 sm:text-xl"
      />
    </div>
  );
}

/* ---------- Quick-select minute chips ---------- */
export function MinuteChips({
  options,
  value,
  onChange,
  suffix = "min",
  size = "md",
}: {
  options: number[];
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
  size?: "sm" | "md";
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = opt === value;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            aria-pressed={active}
            className={cn(
              "rounded-xl border font-mono font-semibold transition-all duration-200 active:scale-95",
              size === "md" ? "h-11 min-w-[58px] px-3 text-sm" : "h-9 min-w-[50px] px-2.5 text-xs",
              active
                ? "border-volt bg-volt text-ink shadow-[0_0_18px_-4px_rgba(215,249,75,0.5)]"
                : "border-line bg-panel-2 text-fog hover:border-line-2 hover:text-white"
            )}
          >
            {opt}
            <span className={cn("ml-0.5 font-sans font-medium", size === "md" ? "text-[9px]" : "text-[8px]")}>
              {suffix}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Small stepper (– value +) ---------- */
export function Stepper({
  value,
  onChange,
  step = 5,
  min = 0,
  max = 240,
}: {
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
}) {
  const btn =
    "flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-panel-2 text-lg font-bold text-fog transition-all hover:border-line-2 hover:text-white active:scale-90";
  return (
    <div className="flex items-center gap-2">
      <button type="button" className={btn} onClick={() => onChange(Math.max(min, value - step))} aria-label="decrease">
        −
      </button>
      <div className="flex h-11 min-w-[76px] flex-col items-center justify-center rounded-xl border border-line bg-panel-2 px-3">
        <span className="font-mono text-base font-bold leading-none text-white">{value}</span>
        <span className="text-[8px] font-semibold uppercase tracking-widest text-mist">min</span>
      </div>
      <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + step))} aria-label="increase">
        +
      </button>
    </div>
  );
}
