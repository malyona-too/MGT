"use client";

import Link from "next/link";
import { useWorkoutDay } from "@/controllers/useWorkoutDay";
import { addDays } from "@/lib/date";
import { buttonStyles, DateSelects, Pager } from "./ui/controls";
import { Icon } from "./ui/Icon";
import { WorkoutForm } from "./WorkoutForm";

const card = "min-h-[88px] w-full rounded-lg border border-line bg-panel";

export function WorkoutsView() {
  const day = useWorkoutDay();
  return (
    <>
      <h1 className="sr-only">Workouts</h1>
      <div className="flex flex-wrap gap-3">
        <Link href={`/dashboard?date=${day.date}`} aria-label="Back to dashboard" className={buttonStyles.square}>
          <Icon name="back" />
        </Link>
        <DateSelects date={day.date} today={day.today} setDate={day.setDate} />
      </div>
      <ul className="mt-6 flex flex-1 flex-col gap-3">
        {day.entries.map((entry) => (
          <li key={entry.id} className={`${card} flex flex-wrap items-center gap-x-4 px-6 py-3`}>
            <span className="min-w-40 flex-1 text-xl font-semibold">{entry.exercise}</span>
            <span className="w-28 text-xl font-semibold text-accent md:w-56">{entry.weight} kg</span>
            <span className="w-36 text-soft">{entry.reps} reps / {entry.sets} sets</span>
            <button type="button" aria-label={`Edit ${entry.exercise}`} className="-mr-2.5 p-2.5 text-accent" onClick={() => day.openForm(entry)}>
              <Icon name="edit" />
            </button>
          </li>
        ))}
        <li>
          <button type="button" aria-label="Add workout" className={`${card} grid place-items-center text-accent`} onClick={() => day.openForm("new")}>
            <Icon name="add" />
          </button>
        </li>
      </ul>
      <Pager unit="day" step={(count) => day.setDate(addDays(day.date, count))} />
      {day.formOpen && (
        <WorkoutForm entry={day.editing} exercises={day.exercises} lastEntry={day.lastEntry} pending={day.pending} save={day.save} remove={day.remove} close={day.closeForm} />
      )}
    </>
  );
}
