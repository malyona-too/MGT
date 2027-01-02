"use client";

import { unstable_rethrow, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { authClient } from "@/lib/auth-client";
import { newPasswordError, type UserOption } from "@/models/user";
import type { MuscleGroup } from "@/models/workout";
import { addExercise } from "./workoutActions";

const FAILED = "Something went wrong. Try again.";

export function useSignIn() {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const signIn = (data: FormData) =>
    start(async () => {
      const { error } = await authClient.signIn.email({
        email: String(data.get("email")),
        password: String(data.get("password")),
        rememberMe: data.has("remember"),
      });
      if (error) setError(error.message ?? FAILED);
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full page load, so nothing from a previous user stays in memory
      else location.assign("/dashboard");
    });
  return { signIn, error, pending };
}

export async function signOut() {
  const { error } = await authClient.signOut();
  if (error) alert("Could not log out. Try again.");
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- the full page load clears this user's data from memory
  else location.assign("/");
}

// The functions below are useActionState actions: they return the message to show under the form.

export async function changePassword(_: string, data: FormData) {
  const newPassword = String(data.get("password"));
  const problem = newPasswordError(newPassword, String(data.get("repeat")));
  if (problem) return problem;
  const { error } = await authClient.changePassword({
    currentPassword: String(data.get("current")),
    newPassword,
    revokeOtherSessions: true,
  });
  return error ? (error.message ?? FAILED) : "Password changed.";
}

export function useChangeUserPassword(users: UserOption[]) {
  return async (_: string, data: FormData) => {
    const newPassword = String(data.get("password"));
    const problem = newPasswordError(newPassword, String(data.get("repeat")));
    if (problem) return problem;
    const user = users.find((u) => u.email === data.get("user"));
    if (!user) return "Choose a user.";
    const { error } = await authClient.admin.setUserPassword({ userId: user.id, newPassword });
    if (error) return error.message ?? FAILED;
    const revoked = await authClient.admin.revokeUserSessions({ userId: user.id });
    return revoked.error
      ? `Password changed, but ${user.email} is still signed in on their devices.`
      : `Password changed for ${user.email}.`;
  };
}

export function useCreateUser() {
  const router = useRouter();
  return async (_: string, data: FormData) => {
    const email = String(data.get("email"));
    const { error } = await authClient.admin.createUser({
      email,
      password: String(data.get("password")),
      name: email.split("@")[0],
    });
    if (error) return error.message ?? FAILED;
    router.refresh();
    return `${email} created.`;
  };
}

export async function submitExercise(_: string, data: FormData) {
  const name = String(data.get("name")).trim();
  if (!name) return "Enter a workout name.";
  try {
    const added = await addExercise({ name, group: data.get("group") as MuscleGroup });
    return added ? `${name} added.` : `${name} already exists.`;
  } catch (error) {
    unstable_rethrow(error); // The session ended: go to the sign-in page.
    return FAILED;
  }
}
