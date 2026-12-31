"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { isDate } from "@/lib/date";
import { useWorkoutStore } from "./WorkoutStore";

/** The date in the URL (?date=YYYY-MM-DD), or today. */
export function useSelectedDate() {
  const { today } = useWorkoutStore();
  const router = useRouter();
  const pathname = usePathname();
  const param = useSearchParams().get("date");

  return {
    today,
    date: isDate(param) ? param : today,
    setDate: (date: string) => router.replace(`${pathname}?date=${date}`, { scroll: false }),
  };
}
