import { Suspense } from "react";
import { requireUser } from "@/controllers/session";
import { AdminLink, SettingsView } from "@/views/SettingsView";

async function AdminOnlyLink() {
  return (await requireUser()).role === "admin" && <AdminLink />;
}

export default function Page() {
  return (
    <>
      <SettingsView />
      <Suspense><AdminOnlyLink /></Suspense>
    </>
  );
}
