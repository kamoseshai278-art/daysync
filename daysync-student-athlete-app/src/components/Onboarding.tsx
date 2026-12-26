import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  BookOpenCheck,
  Bus,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Dumbbell,
  Feather,
  Flame,
  MoonStar,
  NotebookPen,
  School,
  ShieldCheck,
  Sunrise,
  Timer,
  User,
  X,
  Zap,
} from "lucide-react";
import { BRAND } from "../config/brand";
import { generateDailyPlan, formatHours, minutesToTime, timeToMinutes } from "../lib/generateDailyPlan";
import type { HomeworkLoad, IntakeSettings, EnergyLevel } from "../types";
import { HOMEWORK_MINUTES } from "../types";
import { cn } from "../utils/cn";
import { FieldLabel, MinuteChips, TimeField } from "./fields";

const SPORTS = [
  "Rugby",
  "Soccer",
  "Cricket",
  "Netball",
  "Athletics",
  "Swimming",
  "Hockey",
  "Tennis",
  "Basketball",
  "Water Polo",
  "Squash",
  "Golf",
];

const STEP_LABELS = ["Athlete", "Morning", "School", "Training", "Evening", "Review"];

interface OnboardingProps {
  variant: "welcome" | "edit";
  initial: IntakeSettings;
  onDone: (s: IntakeSettings) => void;
  onCancel?: () => void;
}

export default function Onboarding({ variant, initial, onDone, onCancel }: OnboardingProps) {
  const [form, setForm] = useState<IntakeSettings>(initial);
  const [step, setStep] = useState<number>(variant === "welcome" ? 0 : 1);
  const [touched, setTouched] = useState(false);
  const set = <K extends keyof IntakeSettings>(key: K, value: IntakeSettings[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const isEdit = variant === "edit";
  const formStep = step - 1; // 0..5 → STEP_LABELS index
  const totalFormSteps = STEP_LABELS.length;

  // Live deterministic hints
  const hints = useMemo(() => {
    const wake = timeToMinutes(form.wakeTime);
    const readyEnd = wake + form.getReadyMin;
    const schoolStart = timeToMinutes(form.schoolStart);
    const leave = schoolStart - form.commuteSchoolMin;
    const schoolEnd = timeToMinutes(form.schoolEnd);
    const arrHome = schoolEnd + form.commuteSchoolMin;
    const trainingEnd = timeToMinutes(form.trainingEnd);
    const effHome =
      form.postTrainingMode === "time"
        ? timeToMinutes(form.postTrainingTime)
        : trainingEnd + form.postTrainingMin;
    const lightsOut = timeToMinutes(form.lightsOut);
    return { readyEnd, leave, arrHome, effHome, lightsOut };
  }, [form]);

  const schoolValid = timeToMinutes(form.schoolEnd) > timeToMinutes(form.schoolStart);
  const trainingValid = form.isRestDay || timeToMinutes(form.trainingEnd) > timeToMinutes(form.trainingStart);
  const stepValid =
    formStep === 2 ? schoolValid : formStep === 3 ? trainingValid : true;

  const preview = useMemo(() => generateDailyPlan(form, "standard", 0), [form]);

  const next = () => {
    setTouched(true);
    if (!stepValid) return;
    if (step < 6) setStep(step + 1);
    else onDone({ ...form, name: form.name.trim() || "Athlete" });
  };
  const back = () => (step > 0 ? setStep(step - 1) : undefined);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  /* ============ WELCOME SPLASH ============ */
  if (step === 0) {
    return (
      <div className="relative flex min-h-dvh flex-col overflow-hidden bg-ink">
        {/* Hero image */}
        <div className="absolute inset-0">
          <img
            src="/images/hero.jpg"
            alt="South African student athlete sprinting on a track at dawn"
            className="h-full w-full object-cover object-[50%_18%]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/25 to-ink" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/60 via-transparent to-transparent" />
        </div>

        {/* Top brand bar */}
        <header className="relative z-10 flex items-center justify-between px-5 pt-5">
          <BrandMark />
          <span className="rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-volt backdrop-blur-md">
            SA Student-Athlete
          </span>
        </header>

        {/* Bottom content */}
        <div className="relative z-10 mt-auto px-5 pb-8 pt-40">
          <div className="max-w-md">
            <p className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.28em] text-volt">
              <ShieldCheck className="h-3.5 w-3.5" /> Deterministic Daily Planner
            </p>
            <h1 className="font-display text-[56px] font-extrabold italic leading-[0.92] tracking-tight text-white sm:text-6xl">
              WIN THE DAY
              <br />
              <span className="text-volt">BEFORE IT</span>
              <br />
              STARTS.
            </h1>
            <p className="mt-4 max-w-[34ch] text-[13px] font-medium leading-relaxed text-fog/90">
              Tell us your times. {BRAND.name} locks in school, training, homework, recovery and sleep —
              zero overlap, zero decision fatigue, zero missed sessions.
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {["No-overlap time-math", "Locked shower + sleep", "1-tap " + "“I’m wiped” rescue"].map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-white/12 bg-black/45 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider text-fog backdrop-blur-md"
                >
                  {t}
                </span>
              ))}
            </div>

            <button
              onClick={() => setStep(1)}
              className="group mt-6 flex h-15 w-full items-center justify-center gap-3 rounded-2xl bg-volt px-6 py-4 font-display text-xl font-bold uppercase italic tracking-wide text-ink shadow-[0_8px_40px_-6px_rgba(215,249,75,0.45)] transition-all duration-200 active:scale-[0.98]"
            >
              Build My Plan
              <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1.5" />
            </button>
            <p className="mt-3 text-center text-[9px] font-medium uppercase tracking-[0.2em] text-mist/70">
              60 seconds · Private — stays on your phone
            </p>
          </div>
        </div>
      </div>
    );
  }

  /* ============ FORM STEPS ============ */
  return (
    <div className="stadium-bg pitch-lines flex min-h-dvh flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-line/60 bg-ink/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-md items-center justify-between px-4">
          {isEdit ? (
            <button
              onClick={onCancel}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-line text-fog transition-colors hover:text-white"
              aria-label="Close without saving"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              onClick={back}
              disabled={step <= 1}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-line text-fog transition-colors enabled:hover:text-white disabled:opacity-25"
              aria-label="Back"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          <BrandMark compact />
          <div className="w-10 text-right font-mono text-[10px] font-bold uppercase tracking-widest text-mist">
            {formStep + 1}/{totalFormSteps}
          </div>
        </div>
        {/* Progress segments */}
        <div className="mx-auto flex max-w-md gap-1 px-4 pb-2.5">
          {STEP_LABELS.map((label, i) => (
            <div
              key={label}
              className={cn(
                "h-1 flex-1 rounded-full transition-all duration-500",
                i < formStep ? "bg-volt/60" : i === formStep ? "bg-volt shadow-[0_0_8px_rgba(215,249,75,0.5)]" : "bg-line"
              )}
            />
          ))}
        </div>
      </header>

      {/* Card body */}
      <main className="mx-auto w-full max-w-md flex-1 px-4 pb-44 pt-4">
        <div key={step} className="animate-rise rounded-3xl border border-line bg-panel p-5 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]">
          {/* ---------- STEP 1: ATHLETE ---------- */}
          {formStep === 0 && (
            <>
              <StepHead icon={<User className="h-4 w-4" />} kicker="Step 1 · The Athlete" title="Who's going again?" />
              <FieldLabel hint="Optional">Name / nickname</FieldLabel>
              <input
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
                placeholder="e.g. Thandi, Rassie, Siya…"
                maxLength={28}
                className="h-14 w-full rounded-2xl border border-line bg-panel-2 px-4 text-lg font-semibold text-white placeholder-mist/50 outline-none transition-all focus:border-volt"
              />
              <div className="mt-5">
                <FieldLabel hint="12 codes">Your sport</FieldLabel>
                <div className="grid grid-cols-3 gap-2">
                  {SPORTS.map((sport) => {
                    const active = form.sport === sport;
                    return (
                      <button
                        key={sport}
                        type="button"
                        onClick={() => set("sport", sport)}
                        aria-pressed={active}
                        className={cn(
                          "flex h-12 items-center justify-center rounded-xl border px-2 text-[11px] font-bold uppercase tracking-wide transition-all duration-150 active:scale-95",
                          active
                            ? "border-volt bg-volt text-ink shadow-[0_0_20px_-6px_rgba(215,249,75,0.6)]"
                            : "border-line bg-panel-2 text-fog hover:border-line-2 hover:text-white"
                        )}
                      >
                        {sport}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="mt-5 rounded-xl border border-line/60 bg-panel-2/60 px-3 py-2.5 text-[11px] leading-relaxed text-mist">
                DaySync is athlete-native: it protects your training and your sleep first, then fits the rest of life around them.
              </p>
            </>
          )}

          {/* ---------- STEP 2: MORNING ---------- */}
          {formStep === 1 && (
            <>
              <StepHead icon={<Sunrise className="h-4 w-4" />} kicker="Step 2 · The Morning" title="What time does the day start?" />
              <FieldLabel>Wake-up time</FieldLabel>
              <TimeField value={form.wakeTime} onChange={(v) => set("wakeTime", v)} ariaLabel="Wake-up time" />
              <div className="mt-5">
                <FieldLabel hint="Shower · kit · socks · brekkie">Get-ready time (minutes)</FieldLabel>
                <MinuteChips options={[15, 25, 35, 45, 60, 75]} value={form.getReadyMin} onChange={(v) => set("getReadyMin", v)} />
              </div>
              <ComputedStrip label="Out the door" value={minutesToTime(hints.readyEnd)} sub="showered, kitted, fed" />
            </>
          )}

          {/* ---------- STEP 3: SCHOOL ---------- */}
          {formStep === 2 && (
            <>
              <StepHead icon={<School className="h-4 w-4" />} kicker="Step 3 · School" title="School hours & the trip home" />
              <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2">
                <div className="min-w-0">
                  <FieldLabel>Starts</FieldLabel>
                  <TimeField value={form.schoolStart} onChange={(v) => set("schoolStart", v)} ariaLabel="School start" />
                </div>
                <ChevronRight className="mb-4 h-5 w-5 shrink-0 text-mist" />
                <div className="min-w-0">
                  <FieldLabel>Ends</FieldLabel>
                  <TimeField value={form.schoolEnd} onChange={(v) => set("schoolEnd", v)} ariaLabel="School end" />
                </div>
              </div>
              {!schoolValid && touched && (
                <p className="mt-2 text-[11px] font-semibold text-red-400">School end must be after school start — check your times.</p>
              )}
              <div className="mt-5">
                <FieldLabel hint="The trip back">Commute home from school</FieldLabel>
                <MinuteChips options={[10, 15, 20, 30, 45, 60]} value={form.commuteSchoolMin} onChange={(v) => set("commuteSchoolMin", v)} />
              </div>
              <ComputedStrip label="Through your door" value={minutesToTime(hints.arrHome)} sub="after the last bell" icon={<Bus className="h-4 w-4" />} />
            </>
          )}

          {/* ---------- STEP 4: TRAINING ---------- */}
          {formStep === 3 && (
            <>
              <StepHead icon={<Dumbbell className="h-4 w-4" />} kicker="Step 4 · Training" title="When do you train?" />

              {/* Rest day toggle */}
              <button
                type="button"
                role="switch"
                aria-checked={form.isRestDay}
                onClick={() => set("isRestDay", !form.isRestDay)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-line bg-panel-2 p-3.5 text-left transition-all hover:border-line-2"
              >
                <span className="flex items-center gap-3">
                  <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl transition-colors", form.isRestDay ? "bg-cobalt/20 text-cobalt" : "bg-volt/10 text-volt")}>
                    {form.isRestDay ? <MoonStar className="h-5 w-5" /> : <Dumbbell className="h-5 w-5" />}
                  </span>
                  <span>
                    <span className="block text-[13px] font-bold text-white">Rest day / no training</span>
                    <span className="block text-[10px] font-medium text-mist">Engine skips training blocks, adds NSDR + mobility</span>
                  </span>
                </span>
                <span className={cn("switch-track flex h-7 w-12 shrink-0 items-center rounded-full p-1", form.isRestDay ? "bg-volt justify-end" : "bg-panel-3 justify-start")}>
                  <span className="switch-thumb h-5 w-5 rounded-full bg-white shadow" />
                </span>
              </button>

              {!form.isRestDay && (
                <div className="animate-fade">
                  <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2">
                    <div className="min-w-0">
                      <FieldLabel>Starts</FieldLabel>
                      <TimeField value={form.trainingStart} onChange={(v) => set("trainingStart", v)} ariaLabel="Training start" />
                    </div>
                    <ChevronRight className="mb-4 h-5 w-5 shrink-0 text-mist" />
                    <div className="min-w-0">
                      <FieldLabel>Ends</FieldLabel>
                      <TimeField value={form.trainingEnd} onChange={(v) => set("trainingEnd", v)} ariaLabel="Training end" />
                    </div>
                  </div>
                  {!trainingValid && touched && (
                    <p className="mt-2 text-[11px] font-semibold text-red-400">Training must end after it starts.</p>
                  )}

                  <div className="mt-5">
                    <FieldLabel hint="After training">How do you get home?</FieldLabel>
                    <div className="grid grid-cols-2 gap-2">
                      <ModePill active={form.postTrainingMode === "minutes"} onClick={() => set("postTrainingMode", "minutes")} label="Minutes after" sub="commute-style" />
                      <ModePill active={form.postTrainingMode === "time"} onClick={() => set("postTrainingMode", "time")} label="Walks in at" sub="literal time" />
                    </div>
                    <div className="mt-2.5">
                      {form.postTrainingMode === "minutes" ? (
                        <MinuteChips options={[5, 10, 15, 20, 25, 30, 45]} value={form.postTrainingMin} onChange={(v) => set("postTrainingMin", v)} />
                      ) : (
                        <TimeField value={form.postTrainingTime} onChange={(v) => set("postTrainingTime", v)} ariaLabel="Time home after training" />
                      )}
                    </div>
                  </div>
                  <ComputedStrip label="Home, hosed off" value={minutesToTime(hints.effHome)} sub="shower + dinner locked from here" icon={<Timer className="h-4 w-4" />} />
                </div>
              )}
            </>
          )}

          {/* ---------- STEP 5: EVENING ---------- */}
          {formStep === 4 && (
            <>
              <StepHead icon={<MoonStar className="h-4 w-4" />} kicker="Step 5 · Evening & Sleep" title="Protect the evening" />
              <FieldLabel hint="Non-negotiable target">Lights-out / sleep target</FieldLabel>
              <TimeField value={form.lightsOut} onChange={(v) => set("lightsOut", v)} ariaLabel="Lights-out target" />

              <div className="mt-5">
                <FieldLabel>Tonight's homework load</FieldLabel>
                <div className="grid grid-cols-3 gap-2">
                  <LoadCard load="light" icon={<Feather className="h-5 w-5" />} title="Light" sub="20 min · revision" active={form.homeworkLoad === "light"} onClick={() => set("homeworkLoad", "light")} />
                  <LoadCard load="medium" icon={<NotebookPen className="h-5 w-5" />} title="Medium" sub="45 min · normal" active={form.homeworkLoad === "medium"} onClick={() => set("homeworkLoad", "medium")} />
                  <LoadCard load="heavy" icon={<BookOpenCheck className="h-5 w-5" />} title="Heavy" sub="90+ min · crunch" active={form.homeworkLoad === "heavy"} onClick={() => set("homeworkLoad", "heavy")} />
                </div>
              </div>

              <div className="mt-5">
                <FieldLabel hint="Optional but powerful">#1 thing due tomorrow</FieldLabel>
                <input
                  value={form.urgentDeadline}
                  onChange={(e) => set("urgentDeadline", e.target.value)}
                  placeholder="e.g. “English essay draft — 800 words”"
                  maxLength={90}
                  className="h-13 w-full rounded-2xl border border-line bg-panel-2 px-4 py-3.5 text-sm font-medium text-white placeholder-mist/50 outline-none transition-all focus:border-volt"
                />
                <p className="mt-1.5 text-[10px] font-medium text-mist/80">The Rescue engine spends your energy exactly here — and nowhere else.</p>
              </div>

              <div className="mt-5">
                <FieldLabel>Current energy level</FieldLabel>
                <div className="grid grid-cols-3 gap-2">
                  <EnergyCard level="fresh" icon={<BatteryFull className="h-5 w-5" />} title="Fresh" sub="8h+ sleep, bulletproof" active={form.energy === "fresh"} onClick={() => set("energy", "fresh")} tone="volt" />
                  <EnergyCard level="okay" icon={<BatteryMedium className="h-5 w-5" />} title="Okay" sub="normal human" active={form.energy === "okay"} onClick={() => set("energy", "okay")} tone="blue" />
                  <EnergyCard level="fried" icon={<BatteryLow className="h-5 w-5" />} title="Fried" sub="running on fumes" active={form.energy === "fried"} onClick={() => set("energy", "fried")} tone="orange" />
                </div>
              </div>
            </>
          )}

          {/* ---------- STEP 6: REVIEW ---------- */}
          {formStep === 5 && (
            <>
              <StepHead icon={<ClipboardCheck className="h-4 w-4" />} kicker="Step 6 · Review & Ignite" title="Your locked-in day" />
              <div className="grid grid-cols-2 gap-2">
                <ReviewCell label="Wake" value={form.wakeTime} />
                <ReviewCell label="School" value={`${form.schoolStart} – ${form.schoolEnd}`} />
                <ReviewCell
                  label="Training"
                  value={form.isRestDay ? "REST DAY" : `${form.trainingStart} – ${form.trainingEnd}`}
                />
                <ReviewCell label="Home" value={form.isRestDay ? minutesToTime(hints.arrHome) : minutesToTime(hints.effHome)} />
                <ReviewCell label="Homework" value={`${HOMEWORK_MINUTES[form.homeworkLoad]} min · ${form.homeworkLoad}`} />
                <ReviewCell label="Lights out" value={form.lightsOut} />
              </div>

              {/* Engine preview */}
              <div className="mt-4 overflow-hidden rounded-2xl border border-volt/25 bg-gradient-to-br from-volt/10 via-panel-2 to-panel-2">
                <div className="flex items-center gap-2 border-b border-volt/15 px-4 py-2">
                  <Zap className="h-3.5 w-3.5 text-volt" />
                  <span className="text-[9px] font-bold uppercase tracking-[0.22em] text-volt">Engine Preview — Standard Day</span>
                </div>
                <div className="grid grid-cols-4 divide-x divide-line/60 text-center">
                  <PreviewStat value={preview.stats.trainingMin > 0 ? formatHours(preview.stats.trainingMin) : "REST"} label="Training" />
                  <PreviewStat value={`${preview.stats.homeworkScheduledMin}m`} label={preview.stats.capped ? "HW (capped)" : "Homework"} warn={preview.stats.capped} />
                  <PreviewStat value={`${preview.stats.freeMin}m`} label="Free" />
                  <PreviewStat value={formatHours(preview.stats.sleepMin)} label="Sleep" />
                </div>
              </div>

              {preview.stats.capped && (
                <p className="mt-3 flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-400/8 px-3 py-2.5 text-[11px] font-medium leading-snug text-amber-200/90">
                  <Flame className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  {preview.headline}. Overflow is auto-moved — the engine never touches your sleep.
                </p>
              )}
              {form.urgentDeadline.trim() && (
                <p className="mt-3 truncate rounded-xl border border-line bg-panel-2 px-3 py-2.5 text-[11px] font-semibold text-fog">
                  <span className="text-mist">Tomorrow's nemesis: </span>“{form.urgentDeadline.trim()}”
                </p>
              )}
            </>
          )}
        </div>
      </main>

      {/* Sticky CTA */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line/70 bg-ink/90 backdrop-blur-xl" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="mx-auto max-w-md px-4 py-3">
          <button
            onClick={next}
            className={cn(
              "flex h-14 w-full items-center justify-center gap-2 rounded-2xl font-display text-lg font-bold uppercase italic tracking-wide transition-all duration-200 active:scale-[0.98]",
              stepValid
                ? "bg-volt text-ink shadow-[0_8px_36px_-8px_rgba(215,249,75,0.5)]"
                : "cursor-not-allowed bg-panel-3 text-mist"
            )}
          >
            {formStep === totalFormSteps - 1 ? (
              <>
                <Check className="h-5 w-5" strokeWidth={3} /> {isEdit ? "Update My Plan" : "Lock In My Day"}
              </>
            ) : (
              <>
                Continue <ChevronRight className="h-5 w-5" strokeWidth={2.5} />
              </>
            )}
          </button>
          {formStep === totalFormSteps - 1 && (
            <p className="mt-2 text-center text-[9px] font-semibold uppercase tracking-[0.22em] text-mist/70">
              {BRAND.name} computes your perfect day — instantly
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============ sub-components ============ */

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-volt shadow-[0_0_16px_-2px_rgba(215,249,75,0.6)]">
        <Zap className="h-5 w-5 fill-ink text-ink" strokeWidth={2.5} />
      </div>
      {!compact ? (
        <span className="font-display text-2xl font-extrabold italic tracking-tight text-white">
          DAY<span className="text-volt">SYNC</span>
          <span className="ml-1 align-top font-sans text-[9px] font-bold not-italic tracking-[0.3em] text-mist">ZA</span>
        </span>
      ) : (
        <span className="font-display text-lg font-extrabold italic tracking-tight text-white">
          DAY<span className="text-volt">SYNC</span>
        </span>
      )}
    </div>
  );
}

function StepHead({ icon, kicker, title }: { icon: React.ReactNode; kicker: string; title: string }) {
  return (
    <div className="mb-4">
      <div className="mb-2 flex items-center gap-2 text-volt">
        {icon}
        <span className="text-[9px] font-bold uppercase tracking-[0.24em]">{kicker}</span>
      </div>
      <h2 className="font-display text-3xl font-bold italic leading-[1.02] tracking-tight text-white">{title}</h2>
    </div>
  );
}

function ComputedStrip({ label, value, sub, icon }: { label: string; value: string; sub: string; icon?: React.ReactNode }) {
  return (
    <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-volt/25 bg-volt/5 px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-volt/15 text-volt">{icon ?? <Sunrise className="h-4 w-4" />}</span>
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-mist">{label}</p>
          <p className="text-[10px] font-medium text-fog/80">{sub}</p>
        </div>
      </div>
      <span className="font-mono text-2xl font-bold tabular-nums text-volt">{value}</span>
    </div>
  );
}

function ModePill({ active, onClick, label, sub }: { active: boolean; onClick: () => void; label: string; sub: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-xl border px-3 py-2.5 text-left transition-all duration-150 active:scale-[0.97]",
        active ? "border-volt bg-volt/10 ring-1 ring-volt" : "border-line bg-panel-2 hover:border-line-2"
      )}
    >
      <span className={cn("block text-[11px] font-bold uppercase tracking-wide", active ? "text-volt" : "text-fog")}>{label}</span>
      <span className="block text-[9px] font-medium text-mist">{sub}</span>
    </button>
  );
}

function LoadCard({ icon, title, sub, active, onClick, load }: { icon: React.ReactNode; title: string; sub: string; active: boolean; onClick: () => void; load: HomeworkLoad }) {
  void load;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex flex-col items-center gap-1 rounded-2xl border px-2 py-3 transition-all duration-150 active:scale-[0.96]",
        active ? "border-volt bg-volt/12 ring-1 ring-volt" : "border-line bg-panel-2 hover:border-line-2"
      )}
    >
      <span className={active ? "text-volt" : "text-mist"}>{icon}</span>
      <span className={cn("text-[12px] font-extrabold uppercase tracking-wide", active ? "text-white" : "text-fog")}>{title}</span>
      <span className="text-[9px] font-semibold leading-tight text-mist">{sub}</span>
    </button>
  );
}

function EnergyCard({ icon, title, sub, active, onClick, tone, level }: { icon: React.ReactNode; title: string; sub: string; active: boolean; onClick: () => void; tone: "volt" | "blue" | "orange"; level: EnergyLevel }) {
  void level;
  const activeRing = tone === "volt" ? "border-volt ring-volt text-volt" : tone === "blue" ? "border-cobalt ring-cobalt text-cobalt" : "border-orange-400 ring-orange-400 text-orange-400";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex flex-col items-center gap-1 rounded-2xl border px-2 py-3 transition-all duration-150 active:scale-[0.96]",
        active ? cn("bg-panel-3 ring-1", activeRing) : "border-line bg-panel-2 text-mist hover:border-line-2"
      )}
    >
      <span className={active ? undefined : "text-mist"}>{icon}</span>
      <span className={cn("text-[12px] font-extrabold uppercase tracking-wide", active ? "text-white" : "text-fog")}>{title}</span>
      <span className="text-[9px] font-semibold leading-tight text-mist">{sub}</span>
    </button>
  );
}

function ReviewCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-panel-2 px-3 py-2.5">
      <p className="text-[8px] font-bold uppercase tracking-[0.2em] text-mist">{label}</p>
      <p className="mt-0.5 font-mono text-[13px] font-bold tabular-nums text-white">{value}</p>
    </div>
  );
}

function PreviewStat({ value, label, warn = false }: { value: string; label: string; warn?: boolean }) {
  return (
    <div className="px-1 py-3">
      <p className={cn("font-mono text-lg font-bold leading-none tabular-nums", warn ? "text-amber-400" : "text-volt")}>{value}</p>
      <p className="mt-1.5 text-[8px] font-bold uppercase tracking-[0.18em] text-mist">{label}</p>
    </div>
  );
}
