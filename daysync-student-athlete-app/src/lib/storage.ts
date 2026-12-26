import { BRAND } from "../config/brand";
import type { IntakeSettings, PlanMode } from "../types";
import { DEFAULT_SETTINGS } from "../types";

const SETTINGS_KEY = `${BRAND.storagePrefix}.settings.v1`;
const DAY_KEY = `${BRAND.storagePrefix}.day.v1`;

export interface DayState {
  date: string;
  completedIds: string[];
  mode: PlanMode;
  rescueLateMin: number;
  /** number of days the user planned with DaySync (local, fun stat) */
  daysPlanned: number;
}

export const todayISO = () => {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60_000).toISOString().slice(0, 10);
};

export function loadSettings(): IntakeSettings | null {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<IntakeSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return null;
  }
}

export function saveSettings(s: IntakeSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* storage full — fail silently */
  }
}

export function clearSettings() {
  try {
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem(DAY_KEY);
  } catch {
    /* noop */
  }
}

export function loadDayState(): DayState {
  const date = todayISO();
  const fallback: DayState = { date, completedIds: [], mode: "standard", rescueLateMin: 0, daysPlanned: 1 };
  try {
    const raw = localStorage.getItem(DAY_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<DayState>;
    if (parsed.date !== date) {
      // New day — keep the streak counter, reset per-day state
      return { ...fallback, daysPlanned: (parsed.daysPlanned ?? 1) + 1 };
    }
    return { ...fallback, ...parsed, date };
  } catch {
    return fallback;
  }
}

export function saveDayState(d: DayState) {
  try {
    localStorage.setItem(DAY_KEY, JSON.stringify(d));
  } catch {
    /* noop */
  }
}
