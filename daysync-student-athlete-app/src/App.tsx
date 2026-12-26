import { useEffect, useMemo, useState } from "react";
import Dashboard from "./components/Dashboard";
import Onboarding from "./components/Onboarding";
import { generateDailyPlan } from "./lib/generateDailyPlan";
import {
  loadDayState,
  loadSettings,
  saveDayState,
  saveSettings,
  type DayState,
} from "./lib/storage";
import { DEFAULT_SETTINGS, type IntakeSettings, type PlanMode } from "./types";

export default function App() {
  const [settings, setSettings] = useState<IntakeSettings | null>(() => loadSettings());
  const [day, setDay] = useState<DayState>(() => loadDayState());
  const [editOpen, setEditOpen] = useState(false);

  /* ---------- persistence ---------- */
  useEffect(() => {
    if (settings) saveSettings(settings);
  }, [settings]);
  useEffect(() => {
    saveDayState(day);
  }, [day]);

  /* ---------- deterministic plan ---------- */
  const plan = useMemo(
    () => (settings ? generateDailyPlan(settings, day.mode, day.rescueLateMin) : null),
    [settings, day.mode, day.rescueLateMin]
  );

  /* ---------- handlers ---------- */
  const toggleBlock = (id: string) =>
    setDay((d) => {
      const set = new Set(d.completedIds);
      if (set.has(id)) set.delete(id);
      else set.add(id);
      return { ...d, completedIds: [...set] };
    });

  const resetDay = () => setDay((d) => ({ ...d, completedIds: [] }));
  const setMode = (mode: PlanMode) => setDay((d) => ({ ...d, mode }));
  const setRescueLateMin = (rescueLateMin: number) => setDay((d) => ({ ...d, rescueLateMin }));

  const completeOnboarding = (s: IntakeSettings) => {
    setSettings(s);
    window.scrollTo({ top: 0 });
  };

  /* ---------- first run ---------- */
  if (!settings || !plan) {
    return <Onboarding variant="welcome" initial={DEFAULT_SETTINGS} onDone={completeOnboarding} />;
  }

  /* ---------- dashboard ---------- */
  return (
    <>
      <Dashboard
        settings={settings}
        plan={plan}
        mode={day.mode}
        onModeChange={setMode}
        rescueLateMin={day.rescueLateMin}
        onRescueLateMin={setRescueLateMin}
        completedIds={day.completedIds}
        onToggleBlock={toggleBlock}
        onResetDay={resetDay}
        onEditRoutine={() => setEditOpen(true)}
        daysPlanned={day.daysPlanned}
      />

      {/* Edit Routine — full-screen overlay, never loses place */}
      {editOpen && (
        <div
          className="animate-fade fixed inset-0 z-50 overflow-y-auto bg-ink"
          role="dialog"
          aria-modal="true"
          aria-label="Edit your routine"
        >
          <Onboarding
            variant="edit"
            initial={settings}
            onDone={(s) => {
              setSettings(s);
              setEditOpen(false);
              window.scrollTo({ top: 0 });
            }}
            onCancel={() => setEditOpen(false)}
          />
        </div>
      )}
    </>
  );
}
