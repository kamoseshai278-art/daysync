import { generateDailyPlan, minutesToTime, timeToMinutes } from "../src/lib/generateDailyPlan";
import { DEFAULT_SETTINGS, type IntakeSettings } from "../src/types";

let failures = 0;
const check = (name: string, cond: boolean, extra = "") => {
  if (cond) console.log(`  PASS  ${name}`);
  else {
    console.log(`  FAIL  ${name} ${extra}`);
    failures++;
  }
};

function auditBlocks(label: string, plan: ReturnType<typeof generateDailyPlan>) {
  const sorted = [...plan.blocks].sort((a, b) => a.start - b.start);
  let ok = true;
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].start < sorted[i - 1].end) ok = false;
  }
  const ids = new Set(plan.blocks.map((b) => b.id));
  check(`${label}: no block overlaps (${plan.blocks.length} blocks)`, ok);
  check(`${label}: unique ids`, ids.size === plan.blocks.length);
  check(
    `${label}: durations equal end-start`,
    plan.blocks.every((b) => b.end - b.start === b.durationMin)
  );
  const total = plan.blocks.reduce((a, b) => a + b.durationMin, 0);
  console.log(`        wall coverage: ${total} min accounted for · lights-out ${minutesToTime(plan.lightsOutActual)}`);
}

console.log("\n=== 1) DEFAULT SETTINGS — standard day ===");
const p1 = generateDailyPlan(DEFAULT_SETTINGS, "standard", 0);
auditBlocks("standard", p1);
console.log("        blocks:", p1.blocks.map(b => `${minutesToTime(b.start)}-${minutesToTime(b.end)} ${b.id}`).join(" | "));
check("homework full 45m (not capped)", p1.stats.homeworkScheduledMin === 45 && !p1.stats.capped);
check("sleep >= 7h", p1.stats.sleepMin >= 420, `got ${p1.stats.sleepMin}`);
check("training 120m", p1.stats.trainingMin === 120);
check("lights-out hits 22:00 target", minutesToTime(p1.lightsOutActual) === "22:00", `got ${minutesToTime(p1.lightsOutActual)}`);
check("shower block present & locked", p1.blocks.some(b => b.id === "shower" && b.locked));
check("transition buffer 12m present", p1.blocks.some(b => b.id === "transition" && b.durationMin === 12));
check("winddown locked", p1.blocks.some(b => b.id === "winddown" && b.locked));

console.log("\n=== 2) FRIED ENERGY — homework must cap to 15m ===");
const fried: IntakeSettings = { ...DEFAULT_SETTINGS, energy: "fried" };
const p2 = generateDailyPlan(fried, "standard", 0);
auditBlocks("fried", p2);
check("homework capped at 15m", p2.stats.homeworkScheduledMin === 15, `got ${p2.stats.homeworkScheduledMin}`);
check("capped flag set", p2.stats.capped);
check("overflow = 30m", p2.stats.overflowMin === 30);
check("overflow routed to morning window", p2.stats.morningOverflowMin > 0, `morning ${p2.stats.morningOverflowMin}`);

console.log("\n=== 3) HEAVY LOAD + late home — available pool too small ===");
const heavyLate: IntakeSettings = {
  ...DEFAULT_SETTINGS,
  homeworkLoad: "heavy",
  postTrainingMode: "time",
  postTrainingTime: "19:45",
};
const p3 = generateDailyPlan(heavyLate, "standard", 0);
auditBlocks("heavy-late", p3);
console.log("        available evening:", p3.stats.availableEveningMin, "min · HW scheduled:", p3.stats.homeworkScheduledMin, "· morning overflow:", p3.stats.morningOverflowMin, "· off-day:", p3.stats.offDayOverflowMin);
check("homework capped to <=25m", p3.stats.homeworkScheduledMin <= 25, `got ${p3.stats.homeworkScheduledMin}`);
check("all overflow accounted for", p3.stats.homeworkScheduledMin + p3.stats.overflowMin === 90);
check("every overflow minute routed", p3.stats.morningOverflowMin + p3.stats.offDayOverflowMin === p3.stats.overflowMin);

console.log("\n=== 4) RESCUE MODE +30 late ===");
const p4 = generateDailyPlan(DEFAULT_SETTINGS, "rescue", 30);
auditBlocks("rescue+30", p4);
console.log("        lights-out:", minutesToTime(p4.lightsOutActual), "· HW:", p4.stats.homeworkScheduledMin, "· trimmed:", p4.stats.rescueTrimmedMin);
check("homework = 15m survival block", p4.stats.homeworkScheduledMin === 15);
check("no evening free buffer rendered", !p4.blocks.some(b => b.id === "free-evening"));
check("shower still locked", p4.blocks.some(b => b.id === "shower" && b.locked));
check("winddown still locked", p4.blocks.some(b => b.id === "winddown" && b.locked));

console.log("\n=== 5) RESCUE MODE on-time — lights-out earlier than target ===");
const p5 = generateDailyPlan(DEFAULT_SETTINGS, "rescue", 0);
auditBlocks("rescue-on-time", p5);
console.log("        target 22:00 · actual", minutesToTime(p5.lightsOutActual));
check("lights-out at or before 22:00", p5.lightsOutActual <= timeToMinutes("22:00") + 1);

console.log("\n=== 6) REST DAY ===");
const rest: IntakeSettings = { ...DEFAULT_SETTINGS, isRestDay: true };
const p6 = generateDailyPlan(rest, "standard", 0);
auditBlocks("rest-day", p6);
check("no training blocks", !p6.blocks.some(b => b.category === "training"));
check("no commute-training block", !p6.blocks.some(b => b.id === "commute-training"));
check("reset block present", p6.blocks.some(b => b.id === "reset"));
check("training stat = 0", p6.stats.trainingMin === 0);

console.log("\n=== 7) ABSURD EDGE — home at 21:50, lights-out 22:00 ===");
const late21: IntakeSettings = { ...DEFAULT_SETTINGS, postTrainingMode: "time", postTrainingTime: "21:50" };
const p7 = generateDailyPlan(late21, "standard", 0);
auditBlocks("edge-21:50", p7);
check("no negative durations", p7.blocks.every(b => b.durationMin > 0));
check("homework zeroed gracefully", p7.stats.homeworkScheduledMin === 0);
check("sleep still scheduled", p7.blocks.some(b => b.category === "sleep"));

console.log("\n=== 8) LIGHT HOMEWORK + FRESH — full plan renders ===");
const lightFresh: IntakeSettings = { ...DEFAULT_SETTINGS, homeworkLoad: "light", energy: "fresh" };
const p8 = generateDailyPlan(lightFresh, "standard", 0);
auditBlocks("light-fresh", p8);
check("light 20m scheduled in full", p8.stats.homeworkScheduledMin === 20 && p8.stats.homeworkRequiredMin === 20);

console.log(`\n${failures === 0 ? "ALL TESTS PASSED" : failures + " FAILURE(S)"}\n`);
process.exit(failures === 0 ? 0 : 1);
