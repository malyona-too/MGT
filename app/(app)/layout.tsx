import { Suspense } from "react";
import { WorkoutProvider } from "@/controllers/WorkoutStore";
import { Sidebar } from "@/views/Sidebar";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col p-4 md:p-10">
        <Suspense>
          <WorkoutProvider>{children}</WorkoutProvider>
        </Suspense>
      </main>
    </div>
  );
}
