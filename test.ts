import assert from "node:assert/strict";
import { axisTicks } from "./lib/chart";
import { addDays, addMonths, calendarDays, isDate, makeDate } from "./lib/date";
import { cleanNumber } from "./lib/number";
import { bestWeights, groupsOn, lastEntry, type Entry, type Exercise } from "./models/workout";

assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
assert.equal(addMonths("2026-12-15", 1), "2027-01-15");
assert.equal(addMonths("2026-01-15", -1), "2025-12-15");
assert.equal(addDays("2026-12-31", 1), "2027-01-01");
assert.equal(makeDate(2028, 1, 31), "2028-02-29");
assert.ok(isDate("2026-12-29"));
for (const bad of [null, "", "2026-02-30", "2026-13-01", "2026-12-00", "x"]) assert.ok(!isDate(bad));

const december = calendarDays("2026-12-29");
assert.deepEqual([december[0], december.at(-1), december.length], ["2026-11-30", "2027-01-03", 35]);
assert.equal(calendarDays("2027-02-01").length, 28);

// The two axes drawn in the design
assert.deepEqual(axisTicks([100, 110]), [90, 95, 100, 105, 110, 115]);
assert.deepEqual(axisTicks([75, 110]), [70, 80, 90, 100, 110, 120]);
assert.equal(axisTicks([0])[0], 0);
assert.ok(axisTicks([0, 1000])[5] >= 1000);

const exercises: Exercise[] = [{ name: "Deadlift", group: "Back" }, { name: "Bench press", group: "Chest" }];
const entry = (date: string, exercise: string, weight: number): Entry => ({ id: date + weight, date, exercise, weight, reps: 5, sets: 3 });
const entries = [
  entry("2026-12-29", "Deadlift", 110),
  entry("2026-12-29", "Deadlift", 100),
  entry("2026-12-29", "Bench press", 70),
  entry("2026-12-02", "Deadlift", 105),
  entry("2026-01-15", "Deadlift", 75),
];
assert.deepEqual(groupsOn(entries, exercises, "2026-12-29"), ["Chest", "Back"]);
assert.deepEqual(bestWeights(entries, "Deadlift", "2026-12"), [{ at: 2, weight: 105 }, { at: 29, weight: 110 }]);
assert.deepEqual(bestWeights(entries, "Deadlift", "2026"), [{ at: 1, weight: 75 }, { at: 12, weight: 110 }]);
assert.deepEqual(bestWeights([], "", "2026"), []);
assert.equal(lastEntry(entries, "Deadlift", "2026-12-31")?.weight, 100);
assert.equal(lastEntry(entries, "Deadlift", "2026-12-28")?.weight, 105);
assert.equal(lastEntry(entries, "Deadlift", "2026-01-01"), undefined);
for (const [text, clean] of [["100", "10"], ["-5", "5"], ["abc", ""], ["3.5", "3.5"], ["8", "8"]]) assert.equal(cleanNumber(text, 2), clean);
for (const [text, clean] of [["1234", "123"], ["82,5", "82.5"], ["82.555", "82.55"], ["8x2.", "82."], ["1.2.5", "1.25"]]) assert.equal(cleanNumber(text, 3), clean);
console.log("ok");
