"use client";

import { useState } from "react";
import { addMonths, daysInMonth, MONTHS, parts } from "@/lib/date";
import { bestWeights } from "@/models/workout";
import { useSelectedDate } from "./useSelectedDate";
import { useWorkoutStore } from "./WorkoutStore";

export function useChart() {
  const { entries, exercises } = useWorkoutStore();
  const selected = useSelectedDate();
  const [chosen, setExercise] = useState("");
  const exercise = chosen || (exercises[0]?.name ?? "");
  const [view, setView] = useState("Monthly");

  const yearly = view === "Yearly";
  const { year, month } = parts(selected.date);
  const labels = yearly
    ? MONTHS.map((name) => name.slice(0, 3))
    : Array.from({ length: daysInMonth(year, month) }, (_, i) => String(i + 1));

  return {
    ...selected,
    exercises,
    exercise,
    setExercise,
    view,
    setView,
    yearly,
    labels,
    points: bestWeights(entries, exercise, selected.date.slice(0, yearly ? 4 : 7)),
    step: (count: number) => selected.setDate(addMonths(selected.date, yearly ? count * 12 : count)),
  };
}
