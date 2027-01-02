import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "@/lib/auth";

// Pages cannot set cookies, so the session is not extended here but in WorkoutProvider.
export const getUser = cache(
  async () => (await auth.api.getSession({ headers: await headers(), query: { disableRefresh: true } }))?.user,
);

/** The signed-in user. Sends anyone else to the sign-in page. */
export async function requireUser() {
  return (await getUser()) ?? redirect("/");
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/settings");
  return user;
}
