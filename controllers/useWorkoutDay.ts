"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { lastEntry, type Entry } from "@/models/workout";
import { useSelectedDate } from "./useSelectedDate";
import { deleteEntry, saveEntry } from "./workoutActions";
import { useWorkoutStore } from "./WorkoutStore";

export function useWorkoutDay() {
  const { userId, entries, exercises } = useWorkoutStore();
  const selected = useSelectedDate();
  const [form, setForm] = useState<Entry | "new" | null>(null);
  const editing = form === "new" ? null : form;
  const closeForm = () => setForm(null);
  const [pending, start] = useTransition();

  /** Closes the form when the change is saved. Keeps it open, with its values, when it is not. */
  const submit = (change: () => Promise<void>) =>
    start(async () => {
      try {
        await change();
        closeForm();
      } catch (error) {
        unstable_rethrow(error); // The session ended: go to the sign-in page.
        alert("Not saved. Check your connection, or reload the page.");
      }
    });

  return {
    ...selected,
    entries: entries.filter((e) => e.date === selected.date),
    exercises,
    lastEntry: (exercise: string) => lastEntry(entries, exercise, selected.date),
    formOpen: form !== null,
    editing,
    openForm: setForm,
    closeForm,
    pending,
    save(data: FormData) {
      const entry = {
        id: editing?.id,
        date: selected.date,
        exercise: String(data.get("exercise")),
        weight: Number(data.get("weight")),
        reps: Number(data.get("reps")),
        sets: Number(data.get("sets")),
      };
      submit(() => saveEntry(userId, entry));
    },
    remove() {
      if (!editing || !confirm(`Delete ${editing.exercise}?`)) return;
      submit(() => deleteEntry(userId, editing.id));
    },
  };
}
