"use client";

import { useChart } from "@/controllers/useChart";
import { DateSelects, Pager, Select, TodayButton } from "./ui/controls";
import { WeightChart } from "./WeightChart";

export function ChartView() {
  const chart = useChart();
  return (
    <>
      <h1 className="sr-only">Chart</h1>
      <div className="flex flex-wrap gap-3">
        <DateSelects date={chart.date} today={chart.today} setDate={chart.setDate} show={chart.yearly ? "y" : "my"} />
        <TodayButton today={chart.today} setDate={chart.setDate} />
        <Select aria-label="Workout" className="w-[168px]" value={chart.exercise} onChange={(e) => chart.setExercise(e.target.value)}>
          {chart.exercises.length === 0 && <option value="">No workouts</option>}
          {chart.exercises.map((x) => <option key={x.name}>{x.name}</option>)}
        </Select>
        <Select aria-label="View" className="w-[148px] md:ml-auto" value={chart.view} onChange={(e) => chart.setView(e.target.value)}>
          <option>Monthly</option>
          <option>Yearly</option>
        </Select>
      </div>
      <div className="mt-6 flex-1 overflow-x-auto border border-line bg-panel">
        <WeightChart points={chart.points} labels={chart.labels} yearly={chart.yearly} />
      </div>
      <Pager unit={chart.yearly ? "year" : "month"} step={chart.step} />
    </>
  );
}
