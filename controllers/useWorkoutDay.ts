"use client";

import { useState } from "react";
import { lastEntry, type Entry } from "@/models/workout";
import { useSelectedDate } from "./useSelectedDate";
import { useWorkoutStore } from "./WorkoutStore";

export function useWorkoutDay() {
  const { entries, exercises, saveEntry, deleteEntry } = useWorkoutStore();
  const selected = useSelectedDate();
  const [form, setForm] = useState<Entry | "new" | null>(null);
  const editing = form === "new" ? null : form;
  const closeForm = () => setForm(null);

  return {
    ...selected,
    entries: entries.filter((e) => e.date === selected.date),
    exercises,
    lastEntry: (exercise: string) => lastEntry(entries, exercise, selected.date),
    formOpen: form !== null,
    editing,
    openForm: setForm,
    closeForm,
    save(data: FormData) {
      saveEntry({
        // Not crypto.randomUUID(): browsers only have it on https and localhost.
        id: editing?.id ?? String(Date.now()),
        date: selected.date,
        exercise: String(data.get("exercise")),
        weight: Number(data.get("weight")),
        reps: Number(data.get("reps")),
        sets: Number(data.get("sets")),
      });
      closeForm();
    },
    remove() {
      if (!editing || !confirm(`Delete ${editing.exercise}?`)) return;
      deleteEntry(editing.id);
      closeForm();
    },
  };
}
