// Creates .env, the database tables and an admin account. Safe to run again: it keeps existing data.
import { randomBytes } from "node:crypto";
import { appendFileSync, existsSync } from "node:fs";

const email = process.argv[2];
if (!email) {
  console.error("Usage: npm run setup -- you@example.com");
  process.exit(1);
}

if (existsSync(".env")) process.loadEnvFile(".env");
const defaults = { BETTER_AUTH_SECRET: randomBytes(32).toString("base64"), BETTER_AUTH_URL: "http://localhost:3000" };
for (const [name, value] of Object.entries(defaults)) {
  if (process.env[name]) continue;
  appendFileSync(".env", `\n${name}=${value}\n`);
  process.env[name] = value;
}

// Imported here because they read the environment when they load.
const { getMigrations } = await import("better-auth/db/migration");
const { auth } = await import("../lib/auth.ts");
const { db } = await import("../lib/db.ts");
const { createTables } = await import("../models/workoutTable.ts");

db.exec("PRAGMA journal_mode = WAL");
await (await getMigrations(auth.options)).runMigrations();
createTables();

const password = randomBytes(12).toString("base64url");
try {
  await auth.api.createUser({ body: { email, password, name: email.split("@")[0], role: "admin" } });
  console.log(`Admin created.\nEmail: ${email}\nPassword: ${password}\nChange it in Settings after you sign in.`);
} catch (error) {
  console.error(`The database is ready, but no admin was created: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
}
