"use client";

import Link from "next/link";
import { useDashboard } from "@/controllers/useDashboard";
import { addMonths, parts, WEEKDAYS } from "@/lib/date";
import { DateSelects, Pager, TodayButton } from "./ui/controls";

export function DashboardView() {
  const { date, today, setDate, days } = useDashboard();
  return (
    <>
      <h1 className="sr-only">Dashboard</h1>
      <div className="flex flex-wrap gap-3">
        <DateSelects date={date} today={today} setDate={setDate} show="my" />
        <TodayButton today={today} setDate={setDate} />
      </div>
      <div className="mt-8 flex flex-1 flex-col overflow-x-auto">
        <div className="grid min-w-[700px] grid-cols-7 text-sm text-muted">
          {WEEKDAYS.map((name) => <span key={name} className="pb-1.5 pl-3">{name}</span>)}
        </div>
        <div className="grid min-w-[700px] flex-1 auto-rows-fr grid-cols-7 border-t border-l border-line bg-panel">
          {days.map((day) => {
            const isToday = day.date === today;
            return (
              <Link
                key={day.date}
                href={`/workouts?date=${day.date}`}
                aria-label={[day.date, ...day.groups].join(", ")}
                aria-current={isToday ? "date" : undefined}
                className={`min-h-[110px] border-r border-b border-line px-3 py-3 -outline-offset-2 ${
                  isToday ? "bg-accent text-deep" : day.inMonth ? "hover:bg-canvas" : "text-muted hover:bg-canvas"
                }`}
              >
                <span className={isToday ? "font-semibold" : ""}>{parts(day.date).day}</span>
                <ul className={`mt-3 text-sm leading-[22px] ${isToday ? "" : "text-soft"}`}>
                  {day.groups.map((group) => <li key={group}>{group}</li>)}
                </ul>
              </Link>
            );
          })}
        </div>
      </div>
      <Pager unit="month" step={(count) => setDate(addMonths(date, count))} />
    </>
  );
}
