import { db } from "../lib/db.ts";
import type { Entry, Exercise, NewEntry } from "./workout";

/** Needs the user table, which better-auth creates. */
export function createTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS exercise (
      name TEXT PRIMARY KEY COLLATE NOCASE,
      "group" TEXT NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS entry (
      id INTEGER PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      exercise TEXT NOT NULL REFERENCES exercise(name),
      weight REAL NOT NULL,
      reps INTEGER NOT NULL,
      sets INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS entry_user ON entry(userId);
  `);
}

// The rows are copied because React only passes plain objects to the browser, and SQLite rows have no prototype.

export const listExercises = () =>
  db.prepare(`SELECT name, "group" FROM exercise ORDER BY name`).all().map((row) => ({ ...row }) as Exercise);

/** Oldest first: lastEntry relies on it. */
export const listEntries = (userId: string) =>
  db
    .prepare("SELECT CAST(id AS TEXT) AS id, date, exercise, weight, reps, sets FROM entry WHERE userId = ? ORDER BY entry.id")
    .all(userId)
    .map((row) => ({ ...row }) as Entry);

/** Returns false when the name is taken. */
export const addExercise = ({ name, group }: Exercise) =>
  db.prepare("INSERT INTO exercise VALUES (?, ?) ON CONFLICT DO NOTHING").run(name, group).changes === 1;

/** Adds the entry, or changes it when it has an id. */
export function saveEntry(userId: string, { id, date, exercise, weight, reps, sets }: NewEntry) {
  if (id === undefined) {
    db.prepare("INSERT INTO entry (userId, date, exercise, weight, reps, sets) VALUES (?, ?, ?, ?, ?, ?)")
      .run(userId, date, exercise, weight, reps, sets);
    return;
  }
  const { changes } = db
    .prepare("UPDATE entry SET date = ?, exercise = ?, weight = ?, reps = ?, sets = ? WHERE id = ? AND userId = ?")
    .run(date, exercise, weight, reps, sets, id, userId);
  if (!changes) throw new Error("Entry not found");
}

export function deleteEntry(userId: string, id: string) {
  db.prepare("DELETE FROM entry WHERE id = ? AND userId = ?").run(id, userId);
}
