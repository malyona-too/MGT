"use server";

import { refresh } from "next/cache";
import { isEntry, isExercise, type Exercise, type NewEntry } from "@/models/workout";
import * as table from "@/models/workoutTable";
import { requireAdmin, requireUser } from "./session";

// Anyone can call these with any arguments: each one checks the user and the input.

/** The signed-in user. Refuses a tab that was opened by another user, before this one signed in. */
async function requireSameUser(pageUserId: string) {
  const user = await requireUser();
  if (user.id !== pageUserId) throw new Error("Another user has signed in");
  return user;
}

export async function saveEntry(pageUserId: string, entry: NewEntry) {
  const user = await requireSameUser(pageUserId);
  if (!isEntry(entry)) throw new Error("Invalid workout entry");
  table.saveEntry(user.id, entry);
  refresh();
}

export async function deleteEntry(pageUserId: string, id: string) {
  const user = await requireSameUser(pageUserId);
  table.deleteEntry(user.id, id);
  refresh();
}

/** Returns false when the name is taken. */
export async function addExercise(exercise: Exercise) {
  await requireAdmin();
  if (!isExercise(exercise)) throw new Error("Invalid exercise");
  const added = table.addExercise(exercise);
  refresh();
  return added;
}
