import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  CheckCircle2,
  Dumbbell,
  Flame,
  Lightbulb,
  RotateCcw,
  SlidersHorizontal,
  Zap,
} from "lucide-react";
import { formatHours, minutesToTime, timeToMinutes } from "../lib/generateDailyPlan";
import type { IntakeSettings, PlanMode, PlanResult } from "../types";
import { cn } from "../utils/cn";
import { BrandMark } from "./Onboarding";
import TimelineBlock from "./TimelineBlock";

interface DashboardProps {
  settings: IntakeSettings;
  plan: PlanResult;
  mode: PlanMode;
  onModeChange: (m: PlanMode) => void;
  rescueLateMin: number;
  onRescueLateMin: (n: number) => void;
  completedIds: string[];
  onToggleBlock: (id: string) => void;
  onResetDay: () => void;
  onEditRoutine: () => void;
  daysPlanned: number;
}

function useNowMinutes() {
  const [now, setNow] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });
  useEffect(() => {
    const t = window.setInterval(() => {
      const d = new Date();
      setNow(d.getHours() * 60 + d.getMinutes());
    }, 20000);
    return () => window.clearInterval(t);
  }, []);
  return now;
}

function useClock() {
  const [label, setLabel] = useState(() =>
    new Date().toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit", hour12: false })
  );
  useEffect(() => {
    const t = window.setInterval(
      () =>
        setLabel(new Date().toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit", hour12: false })),
      10000
    );
    return () => window.clearInterval(t);
  }, []);
  return label;
}

const LATE_STEPS = [0, 10, 20, 30, 45];

export default function Dashboard({
  settings,
  plan,
  mode,
  onModeChange,
  rescueLateMin,
  onRescueLateMin,
  completedIds,
  onToggleBlock,
  onResetDay,
  onEditRoutine,
  daysPlanned,
}: DashboardProps) {
  const nowMin = useNowMinutes();
  const clock = useClock();
  const today = useMemo(
    () =>
      new Date().toLocaleDateString("en-ZA", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    []
  );

  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const total = plan.blocks.length;
  const done = plan.blocks.filter((b) => completedSet.has(b.id)).length;
  const pct = total === 0 ? 0 : done / total;
  const R = 15;
  const C = 2 * Math.PI * R;

  const isRescue = mode === "rescue";
  const { stats } = plan;
  const name = (settings.name || "Athlete").trim();
  const firstName = name.split(" ")[0];

  const verdict =
    plan.headlineTone === "good"
      ? { wrap: "border-volt/30 bg-volt/8", icon: <CheckCircle2 className="h-5 w-5 text-volt" />, text: "text-volt" }
      : plan.headlineTone === "warn"
        ? { wrap: "border-amber-400/35 bg-amber-400/8", icon: <AlertTriangle className="h-5 w-5 text-amber-400" />, text: "text-amber-300" }
        : { wrap: "border-orange-500/45 bg-orange-500/10", icon: <Zap className="h-5 w-5 fill-orange-400 text-orange-400" />, text: "text-orange-300" };

  const morningWindow = `${minutesToTime(timeToMinutes(settings.wakeTime))}–${minutesToTime(
    timeToMinutes(settings.schoolStart) - settings.commuteSchoolMin
  )}`;

  return (
    <div className="stadium-bg min-h-dvh pb-28">
      {/* ===== Sticky header ===== */}
      <header className="sticky top-0 z-30 border-b border-line/60 bg-ink/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-md items-center justify-between px-4">
          <BrandMark compact />
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-xl border border-line bg-panel-2 px-2.5 py-1.5" title="Days planned with DaySync">
              <Flame className="h-3.5 w-3.5 text-orange-400" />
              <span className="font-mono text-[11px] font-bold text-fog">D{daysPlanned}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-volt/25 bg-volt/8 px-2.5 py-1.5 tabular-nums">
              <span className="h-1.5 w-1.5 animate-glow rounded-full bg-volt" />
              <span className="font-mono text-[11px] font-bold text-volt">{clock}</span>
            </div>
            <button
              onClick={onEditRoutine}
              aria-label="Edit routine"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-panel-2 text-fog transition-all hover:border-volt/50 hover:text-volt active:scale-95"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-md px-4">
        {/* ===== Hero greeting ===== */}
        <section className="pt-5">
          <div className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.26em] text-mist">
            <span className="h-1.5 w-1.5 rounded-full bg-volt shadow-[0_0_6px_rgba(215,249,75,0.8)]" />
            {today}
            <span aria-hidden className="text-line-2">•</span>
            <span className="flex items-center gap-1 text-fog/80">
              <Dumbbell className="h-3 w-3" /> {settings.sport}
            </span>
          </div>
          <h1 className="mt-2 font-display text-[52px] font-extrabold italic leading-[0.92] tracking-tight text-white">
            SAWUBONA,
            <br />
            <span className="text-volt">{firstName.toUpperCase()}.</span>
          </h1>
          <p className="mt-2 text-[12px] font-medium leading-snug text-mist">
            Every minute today already has a job.{" "}
            <span className="text-fog">Your only task: execute.</span>
          </p>
        </section>

        {/* ===== Today's summary bar ===== */}
        <section aria-label="Today's summary" className="mt-4 overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_16px_40px_-18px_rgba(0,0,0,0.9)]">
          <div className="flex items-center justify-between border-b border-line/70 px-3.5 py-1.5">
            <span className="text-[8px] font-extrabold uppercase tracking-[0.26em] text-mist">Today's Load</span>
            <span className="font-mono text-[8px] font-bold uppercase tracking-widest text-mist/70">24h · HH:MM</span>
          </div>
          <div className="grid grid-cols-4 divide-x divide-line/70">
            <SummaryStat value={stats.trainingMin > 0 ? formatHours(stats.trainingMin) : "REST"} label="Training" accent="text-volt" />
            <SummaryStat
              value={`${stats.homeworkScheduledMin}m`}
              label={stats.capped ? "HW · capped" : "Homework"}
              accent={stats.capped ? "text-amber-400" : "text-violet-300"}
            />
            <SummaryStat value={`${stats.freeMin}m`} label="Free buffer" accent="text-zinc-300" />
            <SummaryStat value={formatHours(stats.sleepMin)} label="Sleep" accent="text-indigo-300" />
          </div>
          <div className="flex items-center justify-between gap-2 whitespace-nowrap border-t border-line/70 bg-panel-2/40 px-3.5 py-1.5">
            <span className="text-[8px] font-extrabold uppercase tracking-[0.18em] text-mist">
              Evening pool <span className="font-mono text-fog">· {stats.availableEveningMin}m</span>
            </span>
            <span className="font-mono text-[8px] font-bold uppercase tracking-wider text-mist/70">
              needs {stats.homeworkRequiredMin}m
            </span>
          </div>
        </section>

        {/* ===== Engine verdict banner ===== */}
        <section className={cn("mt-3 rounded-2xl border px-3.5 py-3 transition-colors duration-300", verdict.wrap)} role="status">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 shrink-0">{verdict.icon}</span>
            <div className="min-w-0">
              <p className={cn("text-[12px] font-bold leading-snug", verdict.text)}>{plan.headline}</p>
              {stats.overflowMin > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {stats.morningOverflowMin > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-ink/40 px-2 py-0.5 text-[9px] font-bold text-fog">
                      <ArrowRight className="h-3 w-3 text-volt" /> {stats.morningOverflowMin}m → {morningWindow} power study
                    </span>
                  )}
                  {stats.offDayOverflowMin > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-line bg-ink/40 px-2 py-0.5 text-[9px] font-bold text-fog">
                      <ArrowRight className="h-3 w-3 text-amber-400" /> {stats.offDayOverflowMin}m → off-day / Saturday
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ===== Evening mode switch ===== */}
        <section className="mt-4" aria-label="Evening mode">
          <div className="mb-1.5 flex items-center justify-between px-0.5">
            <span className="text-[8px] font-extrabold uppercase tracking-[0.26em] text-mist">Evening Mode</span>
            <span className="text-[8px] font-semibold text-mist/60">1-tap switch, instant replan</span>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-2xl border border-line bg-panel-2 p-1" role="tablist" aria-label="Plan mode">
            <ModeTab
              active={!isRescue}
              onClick={() => onModeChange("standard")}
              icon={<CalendarCheck2 className="h-4 w-4" />}
              title="Standard"
              sub="Full day, fully fuelled"
            />
            <ModeTab
              active={isRescue}
              onClick={() => onModeChange("rescue")}
              icon={<Zap className="h-4 w-4" />}
              title="Rescue"
              sub="Fried? Survive tonight"
              tone="rescue"
            />
          </div>

          {/* Big 1-tap rescue button (standard) / rescue console (active) */}
          {!isRescue ? (
            <button
              onClick={() => onModeChange("rescue")}
              className="group relative mt-2 flex w-full items-center gap-3 overflow-hidden rounded-2xl border border-orange-500/40 bg-gradient-to-r from-orange-500/18 via-panel to-panel px-4 py-3.5 text-left transition-all duration-200 hover:border-orange-400/60 active:scale-[0.99]"
            >
              <span aria-hidden className="animate-scan absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-orange-400/20 to-transparent" />
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-500/20 text-orange-400">
                <Zap className="h-6 w-6 fill-orange-400" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-lg font-extrabold italic uppercase leading-tight tracking-wide text-orange-300">
                  Training ran late / I'm wiped
                </span>
                <span className="block text-[10px] font-semibold text-mist">
                  1-tap rescue · homework → 15m survival block · shower + sleep locked
                </span>
              </span>
            </button>
          ) : (
            <div className="animate-rise mt-2 rounded-2xl border border-orange-500/45 bg-gradient-to-br from-orange-500/12 via-panel to-panel p-4 shadow-[0_0_40px_-12px_rgba(249,115,22,0.35)]" role="tabpanel">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/25">
                    <Zap className="h-4 w-4 fill-orange-400 text-orange-400" />
                  </span>
                  <div>
                    <p className="font-display text-base font-extrabold italic uppercase leading-none text-orange-300">Rescue Mode</p>
                    <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-widest text-mist">Evening compressed · sleep protected</p>
                  </div>
                </div>
                <button
                  onClick={() => onModeChange("standard")}
                  className="flex items-center gap-1.5 rounded-xl border border-line bg-panel-2 px-2.5 py-2 text-[10px] font-bold uppercase tracking-wider text-fog transition-all hover:border-volt/50 hover:text-volt active:scale-95"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Undo
                </button>
              </div>

              <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-mist">How late did training run?</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {LATE_STEPS.map((m) => (
                  <button
                    key={m}
                    onClick={() => onRescueLateMin(m)}
                    aria-pressed={rescueLateMin === m}
                    className={cn(
                      "h-10 min-w-[52px] rounded-xl border px-3 font-mono text-[12px] font-bold transition-all active:scale-95",
                      rescueLateMin === m
                        ? "border-orange-400 bg-orange-400 text-ink shadow-[0_0_16px_-4px_rgba(251,146,60,0.6)]"
                        : "border-line bg-panel-2 text-fog hover:text-white"
                    )}
                  >
                    {m === 0 ? "On time" : `+${m}m`}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex items-end justify-between gap-3 rounded-xl border border-orange-500/30 bg-ink/50 px-4 py-3">
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-orange-300/90">New lights-out</p>
                  <p className="mt-0.5 text-[10px] font-medium leading-tight text-mist">
                    Shower + {stats.homeworkScheduledMin}m survival block + 20m wind-down. Nothing else makes the cut.
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[34px] font-bold leading-none tabular-nums text-orange-300">
                    {minutesToTime(plan.lightsOutActual)}
                  </p>
                  {plan.lightsOutActual <= timeToMinutes(settings.lightsOut) ? (
                    <p className="mt-1 text-[8px] font-bold uppercase tracking-widest text-volt">
                      {timeToMinutes(settings.lightsOut) - plan.lightsOutActual}m earlier than target
                    </p>
                  ) : (
                    <p className="mt-1 text-[8px] font-bold uppercase tracking-widest text-red-400">
                      Drifted — trim tomorrow, not tonight
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ===== Day progress + reset ===== */}
        <section className="mt-5 flex items-center justify-between px-0.5">
          <div>
            <h2 className="font-display text-2xl font-extrabold italic uppercase leading-none text-white">Today's<br />Timeline</h2>
            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.22em] text-mist">
              {minutesToTime(timeToMinutes(settings.wakeTime))} → {minutesToTime(plan.lightsOutActual)} · {total} blocks
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={onResetDay}
              title="Uncheck all blocks for today"
              aria-label="Reset today's checks"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-panel-2 text-mist transition-all hover:border-line-2 hover:text-white active:scale-95"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            {/* Progress ring */}
            <div className="relative flex h-16 w-16 items-center justify-center" role="img" aria-label={`${done} of ${total} blocks complete`}>
              <svg viewBox="0 0 40 40" className="h-16 w-16 -rotate-90">
                <circle cx="20" cy="20" r={R} fill="none" stroke="#232b36" strokeWidth="3.5" />
                <circle
                  cx="20"
                  cy="20"
                  r={R}
                  fill="none"
                  stroke="#d7f94b"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  strokeDashoffset={C * (1 - pct)}
                  className="ring-progress"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="font-mono text-[12px] font-bold leading-none text-white">{done}</span>
                <span className="text-[6px] font-bold uppercase tracking-widest text-mist">/{total}</span>
              </div>
            </div>
          </div>
        </section>

        {/* ===== Timeline ===== */}
        <ol className="mt-3">
          {plan.blocks.map((block, i) => {
            const start = block.start;
            const end = Math.min(block.end, 1440);
            const isLive = nowMin >= start && nowMin < end && !completedSet.has(block.id);
            const isPast = nowMin >= end;
            return (
              <TimelineBlock
                key={block.id}
                block={block}
                index={i}
                completed={completedSet.has(block.id)}
                isLive={isLive}
                isPast={isPast}
                onToggle={onToggleBlock}
                isLast={i === plan.blocks.length - 1}
              />
            );
          })}
        </ol>

        {/* ===== Coach's call ===== */}
        <section className="mt-2 rounded-2xl border border-line bg-panel p-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-volt" />
            <h3 className="text-[9px] font-extrabold uppercase tracking-[0.26em] text-mist">Coach's Call — Engine Notes</h3>
          </div>
          <ul className="mt-2.5 space-y-2">
            {plan.suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-[11px] font-medium leading-snug text-fog">
                <span className="mt-0.5 font-mono text-[9px] font-bold text-volt">0{i + 1}</span>
                {s}
              </li>
            ))}
          </ul>
        </section>

        {/* ===== Footer ===== */}
        <footer className="mt-5">
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <button
              onClick={onEditRoutine}
              className="flex h-13 items-center justify-center gap-2 rounded-2xl bg-volt px-4 py-4 font-display text-base font-extrabold uppercase italic tracking-wide text-ink shadow-[0_8px_32px_-8px_rgba(215,249,75,0.45)] transition-all active:scale-[0.98]"
            >
              <SlidersHorizontal className="h-5 w-5" strokeWidth={2.5} /> Edit Routine
            </button>
            <button
              onClick={onResetDay}
              className="flex h-13 items-center justify-center gap-2 rounded-2xl border border-line bg-panel-2 px-4 py-4 text-[11px] font-bold uppercase tracking-wider text-fog transition-all hover:border-line-2 hover:text-white active:scale-[0.98]"
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
          </div>
          <div className="mt-4 flex flex-col items-center gap-1.5 border-t border-line/60 pt-4 text-center">
            <BrandMark compact />
            <p className="text-[8px] font-bold uppercase tracking-[0.3em] text-mist/70">Win the day before it starts</p>
            <p className="max-w-[46ch] text-[8px] font-medium leading-relaxed text-mist/50">
              24-hour format throughout. Not medical or sports-science advice — if the
              body says Fried for three days straight, talk to your coach and a
              healthcare professional. Data never leaves this device.
            </p>
          </div>
        </footer>
      </main>

      {/* ===== All-clear ribbon when everything is done ===== */}
      {total > 0 && done === total && (
        <div className="animate-rise pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-volt/50 bg-ink/95 py-3 pl-4 pr-5 shadow-[0_0_50px_-10px_rgba(215,249,75,0.5)] backdrop-blur-xl">
            <BadgeCheck className="h-6 w-6 text-volt" />
            <div>
              <p className="font-display text-base font-extrabold uppercase italic leading-none text-volt">Day cleared.</p>
              <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-widest text-mist">Every block done — recovery starts now</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryStat({ value, label, accent }: { value: string; label: string; accent: string }) {
  return (
    <div className="flex flex-col items-center px-1 py-2.5">
      <span className={cn("font-mono text-xl font-bold leading-none tabular-nums", accent)}>{value}</span>
      <span className="mt-1.5 text-center text-[7px] font-extrabold uppercase leading-tight tracking-[0.14em] text-mist">{label}</span>
    </div>
  );
}

function ModeTab({
  active,
  onClick,
  icon,
  title,
  sub,
  tone = "standard",
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  sub: string;
  tone?: "standard" | "rescue";
}) {
  const activeCls =
    tone === "standard"
      ? "bg-volt text-ink shadow-[0_4px_20px_-6px_rgba(215,249,75,0.5)]"
      : "bg-orange-400 text-ink shadow-[0_4px_20px_-6px_rgba(251,146,60,0.55)]";
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-0.5 rounded-xl px-2 py-2.5 transition-all duration-200 active:scale-[0.98]",
        active ? activeCls : "text-mist hover:text-fog"
      )}
    >
      <span className="flex items-center gap-1.5 text-[12px] font-extrabold uppercase tracking-wider">
        {icon} {title}
      </span>
      <span className={cn("text-[8px] font-semibold", active ? "opacity-75" : "text-mist/70")}>{sub}</span>
    </button>
  );
}
