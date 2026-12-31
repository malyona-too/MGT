"use client";

import { createContext, use, useState, useSyncExternalStore, type ReactNode } from "react";
import { browser } from "react-dom";
import { today } from "@/lib/date";
import type { Entry, Exercise } from "@/models/workout";

// Lets a tab that was left open overnight notice the new day.
function onTabReturn(update: () => void) {
  document.addEventListener("visibilitychange", update);
  return () => document.removeEventListener("visibilitychange", update);
}

function useStore() {
  // shortcut: changes live in memory and are lost on reload, replace with API calls when the backend exists
  const [entries, setEntries] = useState<Entry[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);

  return {
    today: useSyncExternalStore(onTabReturn, today),
    entries,
    exercises,
    saveEntry: (entry: Entry) =>
      setEntries((all) =>
        all.some((e) => e.id === entry.id) ? all.map((e) => (e.id === entry.id ? entry : e)) : [...all, entry],
      ),
    deleteEntry: (id: string) => setEntries((all) => all.filter((e) => e.id !== id)),
    addExercise: (exercise: Exercise) => setExercises((all) => [...all, exercise]),
  };
}

const WorkoutContext = createContext<ReturnType<typeof useStore> | null>(null);

export function WorkoutProvider({ children }: { children: ReactNode }) {
  use(browser("Today depends on the user's time zone."));
  return <WorkoutContext value={useStore()}>{children}</WorkoutContext>;
}

export function useWorkoutStore() {
  const store = use(WorkoutContext);
  if (!store) throw new Error("useWorkoutStore needs a WorkoutProvider above it");
  return store;
}
