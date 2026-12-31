"use client";

import { calendarDays } from "@/lib/date";
import { groupsOn } from "@/models/workout";
import { useSelectedDate } from "./useSelectedDate";
import { useWorkoutStore } from "./WorkoutStore";

export function useDashboard() {
  const { entries, exercises } = useWorkoutStore();
  const selected = useSelectedDate();
  const days = calendarDays(selected.date).map((day) => ({
    date: day,
    inMonth: day.slice(0, 7) === selected.date.slice(0, 7),
    groups: groupsOn(entries, exercises, day),
  }));
  return { ...selected, days };
}
