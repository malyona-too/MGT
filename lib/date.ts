// Dates are "YYYY-MM-DD" strings: they sort, compare and go in URLs as they are. Months are 0-11.

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
export const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const toIso = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);

export function parts(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return { year, month: month - 1, day };
}

export function today() {
  const now = new Date();
  return toIso(now.getFullYear(), now.getMonth(), now.getDate());
}

export function isDate(value: string | null): value is string {
  if (!value || !/^\d{4}-(0[1-9]|1[0-2])-\d\d$/.test(value)) return false;
  const { year, month, day } = parts(value);
  return toIso(year, month, day) === value;
}

export const daysInMonth = (year: number, month: number) =>
  new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

/** Builds a date, moving day 31 back to the last day of a shorter month. */
export const makeDate = (year: number, month: number, day: number) =>
  toIso(year, month, Math.min(day, daysInMonth(year, month)));

export function addDays(date: string, count: number) {
  const { year, month, day } = parts(date);
  return toIso(year, month, day + count);
}

export function addMonths(date: string, count: number) {
  const { year, month, day } = parts(date);
  return makeDate(year, month + count, day);
}

/** Every day in the Monday-to-Sunday weeks that the date's month touches. */
export function calendarDays(date: string) {
  const { year, month } = parts(date);
  const offset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const cells = Math.ceil((offset + daysInMonth(year, month)) / 7) * 7;
  return Array.from({ length: cells }, (_, i) => toIso(year, month, 1 - offset + i));
}
