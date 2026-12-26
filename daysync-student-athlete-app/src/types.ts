export type EnergyLevel = "fresh" | "okay" | "fried";
export type HomeworkLoad = "light" | "medium" | "heavy";
export type PlanMode = "standard" | "rescue";
export type PostTrainingMode = "minutes" | "time";

export type BlockCategory =
  | "morning"
  | "school"
  | "commute"
  | "training"
  | "homework"
  | "recovery"
  | "meal"
  | "transition"
  | "free"
  | "sleep";

export interface IntakeSettings {
  /** Athlete first name */
  name: string;
  /** Sport e.g. Rugby, Athletics */
  sport: string;
  /** HH:MM 24h */
  wakeTime: string;
  /** Minutes to shower/dress/breakfast */
  getReadyMin: number;
  /** HH:MM 24h */
  schoolStart: string;
  /** HH:MM 24h */
  schoolEnd: string;
  /** Minutes commute school -> home */
  commuteSchoolMin: number;
  /** Rest day toggle — no training blocks */
  isRestDay: boolean;
  /** HH:MM 24h */
  trainingStart: string;
  /** HH:MM 24h */
  trainingEnd: string;
  /** How the user gets home after training */
  postTrainingMode: PostTrainingMode;
  /** Minutes after training end until home (when mode = 'minutes') */
  postTrainingMin: number;
  /** Literal time they walk through the door (when mode = 'time') */
  postTrainingTime: string;
  /** Non-negotiable lights out target HH:MM */
  lightsOut: string;
  homeworkLoad: HomeworkLoad;
  /** The #1 thing due tomorrow — free text */
  urgentDeadline: string;
  energy: EnergyLevel;
}

export interface PlanBlock {
  id: string;
  title: string;
  /** Minutes since midnight (0–1439) */
  start: number;
  /** Minutes since midnight; may exceed 1440 never happens — sleep wraps via duration */
  end: number;
  durationMin: number;
  category: BlockCategory;
  /** Short coaching note shown under the title */
  note?: string;
  /** Non-negotiable blocks can never be trimmed by the rescue engine */
  locked?: boolean;
}

export interface PlanStats {
  trainingMin: number;
  homeworkRequiredMin: number;
  homeworkScheduledMin: number;
  freeMin: number;
  sleepMin: number;
  /** Pool of evening minutes between shower-end and wind-down */
  availableEveningMin: number;
  overflowMin: number;
  morningOverflowMin: number;
  offDayOverflowMin: number;
  capped: boolean;
  /** In rescue mode: minutes the rescue engine trimmed */
  rescueTrimmedMin: number;
}

export interface PlanResult {
  mode: PlanMode;
  blocks: PlanBlock[];
  stats: PlanStats;
  /** Actual lights-out after math (may drift later, or pull earlier in rescue) */
  lightsOutActual: number;
  /** True when lights-out landed later than the intake target */
  lightsOutDrifted: boolean;
  suggestions: string[];
  /** Human headline for the evening, e.g. "Homework capped — overflow moved" */
  headline: string;
  headlineTone: "good" | "warn" | "rescue";
}

export const DEFAULT_SETTINGS: IntakeSettings = {
  name: "",
  sport: "Rugby",
  wakeTime: "05:30",
  getReadyMin: 35,
  schoolStart: "07:30",
  schoolEnd: "14:30",
  commuteSchoolMin: 30,
  isRestDay: false,
  trainingStart: "15:30",
  trainingEnd: "17:30",
  postTrainingMode: "minutes",
  postTrainingMin: 25,
  postTrainingTime: "18:00",
  lightsOut: "22:00",
  homeworkLoad: "medium",
  urgentDeadline: "",
  energy: "okay",
};

export const HOMEWORK_MINUTES: Record<HomeworkLoad, number> = {
  light: 20,
  medium: 45,
  heavy: 90,
};
