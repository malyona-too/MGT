import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

const file = process.env.DATABASE_FILE ?? "mgt.db";
mkdirSync(dirname(file), { recursive: true });
export const db = new DatabaseSync(file, { timeout: 5000 });
