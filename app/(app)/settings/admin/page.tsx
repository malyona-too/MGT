import { Suspense } from "react";
import { requireAdmin } from "@/controllers/session";
import { listUsers } from "@/models/userTable";
import { AdminView } from "@/views/AdminView";

async function Admin() {
  await requireAdmin();
  return <AdminView users={listUsers()} />;
}

export default function Page() {
  return <Suspense><Admin /></Suspense>;
}
