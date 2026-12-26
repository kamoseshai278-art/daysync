/**
 * DaySync — deterministic daily scheduling engine.
 *
 * Every time in the plan is expressed as minutes since midnight (HH:MM 24h).
 * Blocks are laid down with strict cursor math: nothing overlaps, nothing is
 * scheduled during school / commute / training, and the post-training
 * shower + hygiene block and the pre-sleep wind-down are LOCKED — they can
 * never be trimmed, even by the 1-tap Rescue mode.
 */

import {
  HOMEWORK_MINUTES,
  type BlockCategory,
  type IntakeSettings,
  type PlanBlock,
  type PlanMode,
  type PlanResult,
} from "../types";

/* ---------------- time primitives ---------------- */

export const timeToMinutes = (t: string): number => {
  const [hRaw, mRaw] = (t ?? "00:00").split(":");
  const h = Number(hRaw);
  const m = Number(mRaw);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return (((h * 60 + m) % 1440) + 1440) % 1440;
};

/** Minutes since midnight -> "HH:MM" (24h). Wraps past midnight. */
export const minutesToTime = (mins: number): string => {
  const norm = ((Math.round(mins) % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60);
  const m = norm % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

export const formatDuration = (mins: number): string => {
  const m = Math.max(0, Math.round(mins));
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem === 0 ? `${h}h` : `${h}h ${String(rem).padStart(2, "0")}m`;
};

export const formatHours = (mins: number): string => `${(Math.max(0, mins) / 60).toFixed(1)}h`;

export const minutesToClockLabel = (mins: number): string => {
  // "06:05" with suffix helper for cross-midnight sleep display
  return minutesToTime(mins);
};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const truncate = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

const CATEGORY_ORDER: BlockCategory[] = [
  "morning",
  "commute",
  "school",
  "training",
  "homework",
  "recovery",
  "meal",
  "transition",
  "free",
  "sleep",
];

/* ---------------- the engine ---------------- */

export function generateDailyPlan(
  s: IntakeSettings,
  mode: PlanMode = "standard",
  rescueLateMin = 0
): PlanResult {
  const blocks: PlanBlock[] = [];
  const suggestions: string[] = [];

  const WINDDOWN = 20; // locked pre-sleep routine
  const TRANSITION = 12; // kit-prep buffer before training
  const SHOWER = 30; // locked post-training shower + hygiene + dinner
  const RESET = 15; // rest-day reset snack

  const late = mode === "rescue" ? clamp(Math.round(rescueLateMin), 0, 180) : 0;

  // ---- sanitised intake ----
  const wake = timeToMinutes(s.wakeTime);
  const getReadyMin = clamp(Math.round(s.getReadyMin || 0), 10, 120);
  const readyEnd = wake + getReadyMin;
  let schoolStart = timeToMinutes(s.schoolStart);
  let schoolEnd = timeToMinutes(s.schoolEnd);
  if (schoolEnd <= schoolStart) schoolEnd = Math.min(schoolStart + 420, 1439);
  const commuteMin = clamp(Math.round(s.commuteSchoolMin || 0), 0, 180);
  const arrHome = schoolEnd + commuteMin;
  const leave = schoolStart - commuteMin;
  const lightsOutT = timeToMinutes(s.lightsOut);

  let trainingStart = timeToMinutes(s.trainingStart);
  let trainingEnd = timeToMinutes(s.trainingEnd);
  if (trainingEnd <= trainingStart) trainingEnd = Math.min(trainingStart + 90, 1439);

  const postTrainingHome =
    s.postTrainingMode === "time"
      ? timeToMinutes(s.postTrainingTime)
      : trainingEnd + clamp(Math.round(s.postTrainingMin || 0), 0, 240);
  const effectiveHome = postTrainingHome + late;

  const isTraining = !s.isRestDay;
  const homeworkReq = HOMEWORK_MINUTES[s.homeworkLoad] ?? 45;
  const urgent = s.urgentDeadline.trim();
  const fried = s.energy === "fried";

  // ---- evening math comes FIRST (it decides the morning overflow) ----
  const eveningStart = isTraining ? effectiveHome : arrHome;
  const chainStart = isTraining ? eveningStart : eveningStart + RESET;
  const showerStart = chainStart;
  const showerEnd = showerStart + SHOWER;
  const winddownAnchor = lightsOutT - WINDDOWN;
  const availableEveningRaw = winddownAnchor - showerEnd;
  const availableEvening = Math.max(0, Math.round(availableEveningRaw));

  // ---- homework capping ----
  let homeworkScheduled = 0;
  let capped = false;
  if (mode === "rescue") {
    homeworkScheduled = availableEvening <= 0 ? 0 : Math.min(15, availableEvening);
    capped = homeworkReq > homeworkScheduled;
  } else if (fried) {
    homeworkScheduled = availableEvening <= 0 ? 0 : Math.min(15, availableEvening);
    capped = homeworkReq > homeworkScheduled;
  } else if (availableEvening >= homeworkReq) {
    homeworkScheduled = homeworkReq;
  } else {
    homeworkScheduled = availableEvening <= 0 ? 0 : clamp(availableEvening, Math.min(15, availableEvening), 25);
    capped = true;
  }

  const overflow = Math.max(0, homeworkReq - homeworkScheduled);
  const rescueTrimmed = mode === "rescue" ? overflow : 0;

  // ---- morning overflow placement ----
  const morningGap = leave - readyEnd;
  let morningOverflow = 0;
  if (overflow > 0 && morningGap >= 25) {
    morningOverflow = Math.min(overflow, morningGap - 5);
  }
  const offDayOverflow = overflow - morningOverflow;

  /* ---------------- block construction ---------------- */

  const push = (
    id: string,
    title: string,
    start: number,
    end: number,
    category: BlockCategory,
    extra?: Partial<Pick<PlanBlock, "note" | "locked">>
  ) => {
    if (end - start <= 0) return;
    blocks.push({
      id,
      title,
      start: Math.round(start),
      end: Math.round(end),
      durationMin: Math.round(end - start),
      category,
      ...extra,
    });
  };

  // Morning
  push("wake", "Wake Up + Hydrate", wake, wake + 10, "morning", {
    note: "500ml water before anything else. Get light in your eyes.",
  });
  push("ready", "Get Ready + Breakfast", wake + 10, readyEnd, "morning", {
    note: "Shower, kit, socks — sorted. Eat for the session, not for the cravings.",
  });
  const studyStart = readyEnd;
  push("ps-study", "Pre-School Power Study", studyStart, studyStart + morningOverflow, "homework", {
    note: `Overflow from last night — ${urgent ? `“${truncate(urgent, 48)}”` : "the urgent one"} only.`,
  });
  const morningFreeStart = studyStart + morningOverflow;
  push("morning-buffer", "Morning Buffer", morningFreeStart, leave, "free", {
    note: "Pack bag, prep bottle + cap, double-check kit for training.",
  });
  push("commute-school", "Commute to School", leave, schoolStart, "commute", {
    note: "Podcast of 20 min, then drill your 3 memory hooks.",
  });

  // School
  push("school", "School — Full Focus", schoolStart, schoolEnd, "school", {
    locked: true,
    note: "Lock in. This is where the marks happen — train hard, study harder.",
  });
  push("commute-home", "Commute Home", schoolEnd, arrHome, "commute", {
    note: "Decompress. No screens — let your brain drop into recovery.",
  });

  if (isTraining) {
    const transitionStart = Math.max(arrHome, trainingStart - TRANSITION);
    // Refuel block between arriving home and the kit-prep buffer
    const refuelDur = transitionStart - arrHome;
    if (refuelDur >= 10) {
      push("refuel", "Refuel + Change into Kit", arrHome, transitionStart, "meal", {
        note: "Carbs + protein now: banana, yoghurt, sandwich. Then straight into kit.",
      });
    } else if (refuelDur > 0) {
      push("refuel", "Refuel Fast", arrHome, transitionStart, "meal", {
        note: "Quick carbs — banana and a juice. No time to sit down.",
      });
    }
    push("transition", "Kit-Prep Transition", transitionStart, trainingStart, "transition", {
      locked: true,
      note: "Cap, bottle, boots, mouth-guard. Checklist before you walk out the door.",
    });
    push("training", "Training — Go to Work", trainingStart, trainingEnd, "training", {
      locked: true,
      note: "Leave it all on the field. Coaches' instructions first, ego last.",
    });
    push("commute-training", "Head Home", trainingEnd, effectiveHome, "commute", {
      note:
        late > 0
          ? `Training ran +${late} min late — straight home, no detours.`
          : "Straight home. No det­ours, no shops, no drama.",
    });
    push("shower", "Shower + Hygiene + Dinner", showerStart, showerEnd, "recovery", {
      locked: true,
      note: "Non-negotiable. Hot shower, cold finish. Protein + carbs within 60 min of training.",
    });
  } else {
    push("reset", "Recharge + Snack", eveningStart, eveningStart + RESET, "recovery", {
      note: "Rest day — no training blocks. Short walk or 20 min NSDR. No doomscrolling.",
    });
    push("dinner", "Dinner + Hygiene", chainStart, chainStart + SHOWER, "meal", {
      locked: true,
      note: "Eat properly — growth and repair happen tonight. Shower before couch.",
    });
  }

  // Homework
  const homeworkStart = showerEnd;
  const homeworkEnd = homeworkStart + homeworkScheduled;
  if (homeworkScheduled > 0) {
    const mins = formatDuration(homeworkScheduled);
    push(
      "homework",
      capped ? "Minimum Viable Task" : "Homework Block",
      homeworkStart,
      homeworkEnd,
      "homework",
      {
        note: capped
          ? urgent
            ? `SURVIVAL ${mins}: “${truncate(urgent, 64)}” — and nothing else. Timer on, phone away.`
            : `SURVIVAL ${mins}: the #1 thing due tomorrow only. Timer on, phone away.`
          : urgent
            ? `Attack order: “${truncate(urgent, 64)}” first, then the rest.`
            : "Phone in another room. 25-minute sprints, 5-minute legs-up breaks.",
      }
    );
  }

  // Free buffer — only in standard mode, only if it renders >= 10 min
  let freeDur = 0;
  if (mode !== "rescue") {
    freeDur = Math.max(0, winddownAnchor - homeworkEnd);
    if (freeDur >= 10) {
      push("free-evening", "Free Buffer — Decompress", homeworkEnd, homeworkEnd + freeDur, "free", {
        note: "Stretch, call a friend, music, series — completely guilt-free. This is the payoff.",
      });
    }
  }

  // Wind-down + sleep.
  // Standard: anchored to lights-out target (or drift if the evening ran long).
  // Rescue: anchored directly after the survival block — lights-out pulls EARLIER.
  const windStart =
    mode === "rescue" ? homeworkEnd : Math.max(winddownAnchor, homeworkEnd + freeDur);
  const windEnd = windStart + WINDDOWN;
  push("winddown", "Wind-Down — Protect the Sleep", windStart, windEnd, "recovery", {
    locked: true,
    note: "No screens, no caffeine, lights dim. Legs-up-the-wall or breath work, 4-7-8 breathing.",
  });
  const sleepMin = 1440 - windEnd + wake;
  push("sleep", "Lights Out — Sleep to Recover", windEnd, windEnd + sleepMin, "sleep", {
    note: `${formatDuration(sleepMin)} of sleep banked. This is the actual performance drug.`,
  });

  const lightsOutActual = windEnd;
  const lightsOutDrifted = lightsOutActual > lightsOutT + 1;

  // ---- headline + suggestions ----
  let headline: string;
  let headlineTone: PlanResult["headlineTone"];
  if (mode === "rescue") {
    headline = `Rescue mode — homework trimmed to ${homeworkScheduled}m, lights-out ${minutesToTime(lightsOutActual)}`;
    headlineTone = "rescue";
  } else if (capped) {
    headline = `Homework capped at ${homeworkScheduled}m — overflow moved to protect sleep`;
    headlineTone = "warn";
  } else {
    headline = "Locked in — every minute has a job, nothing left to decide";
    headlineTone = "good";
  }

  const winLabel = `${minutesToTime(wake)}–${minutesToTime(leave)}`;
  if (mode === "rescue") {
    suggestions.push(
      urgent
        ? `Survival block only: “${truncate(urgent, 56)}”. ${homeworkScheduled} minutes, timer on.`
        : `Survival block only: the #1 thing due tomorrow. ${homeworkScheduled} minutes, timer on.`,
      "Shower, wind-down and sleep are untouchable — everything else is negotiable tonight.",
      `${overflow} min of homework moves to tomorrow's ${winLabel} pre-school window or Saturday morning.`
    );
  } else {
    if (capped) {
      suggestions.push(
        urgent
          ? `Minimum Viable Task: “${truncate(urgent, 56)}” — ${homeworkScheduled} minutes, timer on.`
          : `Minimum Viable Task: just the #1 most urgent deadline — ${homeworkScheduled} minutes, timer on.`
      );
      if (morningOverflow > 0) {
        suggestions.push(
          `${morningOverflow} min moved to tomorrow's ${winLabel} pre-school window — knock it out before the bell.`
        );
      }
      if (offDayOverflow > 0) {
        suggestions.push(`${offDayOverflow} min parked for the off-day / Saturday — don't sacrifice sleep for it.`);
      }
      if (fried) suggestions.push("Fried nerves? Caffeine cut-off is 14:00, carbs at dinner, screens off at wind-down.");
      else if (!morningOverflow && !offDayOverflow)
        suggestions.push("Evening pool is smaller than the homework load — the cap protects your sleep, non-negotiable.");
    } else if (s.energy === "fresh") {
      suggestions.push("Fresh legs, fresh brain — attack homework within 10 minutes of the shower block.");
      suggestions.push("Use the free buffer for mobility or a walk — not for scrolling.");
    } else if (s.energy === "fried") {
      suggestions.push("Hang on — fried energy detected. Evening capped to protect recovery.");
    } else {
      suggestions.push("Same bedtime, same wake time — consistency compounds faster than motivation.");
      if (isTraining) suggestions.push("Hydrate through training: 150–250 ml every 15 minutes in the heat.");
    }
    if (!isTraining) {
      suggestions.push("Rest day: 20 min mobility + one proper meal beats one extra hour of study.");
    }
    if (lightsOutDrifted) {
      suggestions.push(
        `Heads-up: the chain ran long — lights-out drifts to ${minutesToTime(lightsOutActual)}. Tomorrow, start the shower block on time.`
      );
    }
  }

  /* ---------------- stats ---------------- */

  const freeMin = blocks
    .filter((b) => b.category === "free")
    .reduce((acc, b) => acc + b.durationMin, 0);

  const stats = {
    trainingMin: isTraining ? Math.max(0, trainingEnd - trainingStart) : 0,
    homeworkRequiredMin: homeworkReq,
    homeworkScheduledMin: homeworkScheduled,
    freeMin,
    sleepMin,
    availableEveningMin: availableEvening,
    overflowMin: overflow,
    morningOverflowMin: morningOverflow,
    offDayOverflowMin: offDayOverflow,
    capped,
    rescueTrimmedMin: rescueTrimmed,
  };

  blocks.sort((a, b) => a.start - b.start || CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category));

  return {
    mode,
    blocks,
    stats,
    lightsOutActual,
    lightsOutDrifted,
    suggestions: suggestions.filter(Boolean),
    headline,
    headlineTone,
  };
}
