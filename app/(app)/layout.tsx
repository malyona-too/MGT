import { Suspense, type ReactNode } from "react";
import { requireUser } from "@/controllers/session";
import { WorkoutProvider } from "@/controllers/WorkoutStore";
import { listEntries, listExercises } from "@/models/workoutTable";
import { Sidebar } from "@/views/Sidebar";

async function UserName() {
  return (await requireUser()).name;
}

async function UserData({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return <WorkoutProvider userId={user.id} entries={listEntries(user.id)} exercises={listExercises()}>{children}</WorkoutProvider>;
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar name={<Suspense fallback="User"><UserName /></Suspense>} />
      <main className="flex min-w-0 flex-1 flex-col p-4 md:p-10">
        <Suspense>
          <UserData>{children}</UserData>
        </Suspense>
      </main>
    </div>
  );
}
