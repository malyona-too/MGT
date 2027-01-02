import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getUser } from "@/controllers/session";
import { LoginView } from "@/views/LoginView";

async function SkipIfSignedIn() {
  if (await getUser()) redirect("/dashboard");
  return null;
}

export default function Page() {
  return (
    <>
      <Suspense><SkipIfSignedIn /></Suspense>
      <LoginView />
    </>
  );
}
