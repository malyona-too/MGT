"use client";

import { createContext, use, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { browser } from "react-dom";
import { authClient } from "@/lib/auth-client";
import { today } from "@/lib/date";
import type { Entry, Exercise } from "@/models/workout";

// Lets a tab that was left open overnight notice the new day.
function onTabReturn(update: () => void) {
  document.addEventListener("visibilitychange", update);
  return () => document.removeEventListener("visibilitychange", update);
}

type Data = { userId: string; entries: Entry[]; exercises: Exercise[] };

const WorkoutContext = createContext<(Data & { today: string }) | null>(null);

export function WorkoutProvider({ userId, entries, exercises, children }: Data & { children: ReactNode }) {
  use(browser("Today depends on the user's time zone."));
  const date = useSyncExternalStore(onTabReturn, today);
  // Extends the session, so people who use the app stay signed in.
  useEffect(() => void authClient.getSession(), []);
  return <WorkoutContext value={{ today: date, userId, entries, exercises }}>{children}</WorkoutContext>;
}

export function useWorkoutStore() {
  const store = use(WorkoutContext);
  if (!store) throw new Error("useWorkoutStore needs a WorkoutProvider above it");
  return store;
}
