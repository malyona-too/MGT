export const MUSCLE_GROUPS = ["Chest", "Back", "Legs", "Shoulder", "Biceps", "Triceps", "Abs"] as const;
export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export type Exercise = { name: string; group: MuscleGroup };
export type Entry = {
  id: string;
  date: string;
  exercise: string;
  weight: number;
  reps: number;
  sets: number;
};

/** Muscle groups trained on a date, in MUSCLE_GROUPS order. */
export function groupsOn(entries: Entry[], exercises: Exercise[], date: string) {
  const done = new Set(entries.filter((e) => e.date === date).map((e) => e.exercise));
  return MUSCLE_GROUPS.filter((group) => exercises.some((x) => x.group === group && done.has(x.name)));
}

/** Most recent entry for an exercise on or before a date. On the same day, the one added last wins. */
export function lastEntry(entries: Entry[], exercise: string, date: string) {
  return entries
    .filter((e) => e.exercise === exercise && e.date <= date)
    .reduce<Entry | undefined>((last, e) => (last && last.date > e.date ? last : e), undefined);
}

/** Heaviest weight per day for a "YYYY-MM" period, or per month for "YYYY". `at` is the day or month number. */
export function bestWeights(entries: Entry[], exercise: string, period: string) {
  const best = new Map<number, number>();
  for (const e of entries) {
    if (e.exercise !== exercise || !e.date.startsWith(period + "-")) continue;
    const at = Number(e.date.slice(period.length + 1, period.length + 3));
    best.set(at, Math.max(best.get(at) ?? 0, e.weight));
  }
  return [...best].map(([at, weight]) => ({ at, weight })).sort((a, b) => a.at - b.at);
}
