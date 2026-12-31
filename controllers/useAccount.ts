"use client";

import { useRouter } from "next/navigation";
import { newPasswordError } from "@/models/user";
import type { MuscleGroup } from "@/models/workout";
import { useWorkoutStore } from "./WorkoutStore";

const NOT_SAVED = "Not saved: the backend is not connected yet.";

export function useSignIn() {
  const router = useRouter();
  // shortcut: accepts any email and password, check them on the server before real data goes in
  return () => router.push("/dashboard");
}

// The functions below are useActionState actions: they return the message to show under the form.

export async function changePassword(_: string, data: FormData) {
  return newPasswordError(String(data.get("password")), String(data.get("repeat"))) ?? NOT_SAVED;
}

export async function createUser() {
  return NOT_SAVED;
}

export function useAddExercise() {
  const { exercises, addExercise } = useWorkoutStore();
  return async (_: string, data: FormData) => {
    const name = String(data.get("name")).trim();
    if (!name) return "Enter a workout name.";
    if (exercises.some((x) => x.name.toLowerCase() === name.toLowerCase())) return `${name} already exists.`;
    addExercise({ name, group: data.get("group") as MuscleGroup });
    return `${name} added.`;
  };
}
