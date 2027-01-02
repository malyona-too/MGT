// Browser test of sign-in, permissions and workouts. It uses a temporary database, never mgt.db.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { chromium } from "playwright-core";

const URL = "http://localhost:3100";
const ADMIN = "admin@example.com";
const BOB = "bob@example.com";
const folder = mkdtempSync(join(tmpdir(), "mgt-"));
const env = {
  ...process.env,
  DATABASE_FILE: join(folder, "test.db"),
  BETTER_AUTH_URL: URL,
  BETTER_AUTH_SECRET: "only-for-tests-0123456789-abcdefghijklmnop",
};

const setup = () => execFileSync(process.execPath, ["scripts/setup.mts", ADMIN], { env, encoding: "utf8", stdio: "pipe" });
const adminPassword = /Password: (.+)/.exec(setup())[1].trim();
assert.throws(setup, /no admin was created: User already exists/);

const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", "3100"], { env, stdio: ["ignore", "pipe", "inherit"] });
const db = new DatabaseSync(env.DATABASE_FILE, { timeout: 5000 });
let browser;

async function open() {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const dialogs = [];
  page.on("dialog", (dialog) => { dialogs.push(dialog.message()); dialog.accept(); });
  page.on("pageerror", (error) => { console.error("Page error:", error.message); process.exitCode = 1; });
  return { context, page, dialogs };
}

async function signIn(page, email, password) {
  await page.goto(URL);
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.check("[name=remember]");
  await page.click("button:text-is('Sign in')");
}

const card = (page, title) => page.locator("form", { has: page.locator(`h2:text-is("${title}")`) });

/** Fills in a settings card, submits it and waits for the message. */
async function submit(page, title, fields, message) {
  const form = card(page, title);
  for (const [name, value] of Object.entries(fields)) {
    const field = form.locator(`[name=${name}]`);
    if (await field.evaluate((element) => element.tagName === "SELECT")) await field.selectOption(value);
    else await field.fill(value);
  }
  await form.locator("button").click();
  await form.locator(`[role=status]:has-text("${message}")`).waitFor();
}

async function fillWorkout(page, weight) {
  const dialog = page.locator("dialog");
  await dialog.locator("[name=exercise]").selectOption("Deadlift");
  for (const [name, value] of Object.entries({ weight, reps: "5", sets: "3" })) await dialog.locator(`[name=${name}]`).fill(value);
  return dialog;
}

async function run() {
  const { context, page, dialogs } = await open();
  const offline = async (action) => { await context.setOffline(true); await action(); await context.setOffline(false); };
  const status = (text) => page.waitForSelector(`[role=status]:has-text("${text}")`);

  // Signing in
  await page.goto(`${URL}/dashboard`);
  await page.waitForURL(`${URL}/`);
  const signUp = await context.request.post(`${URL}/api/auth/sign-up/email`, { headers: { origin: URL }, data: { email: "x@example.com", password: "password1", name: "x" } });
  assert.equal(signUp.status(), 400);
  await signIn(page, ADMIN, "wrong-password");
  await status("Invalid email or password");
  await page.click("text=Forgot password?");
  await status("Ask your administrator");
  await offline(async () => { await page.click("button:text-is('Sign in')"); await status("No connection"); });
  await signIn(page, ADMIN, adminPassword);
  await page.waitForURL(`${URL}/dashboard`);

  // Using the app keeps the session alive
  const cookieEnd = async () => (await context.cookies()).find((cookie) => cookie.name.endsWith("session_token")).expires;
  const before = await cookieEnd();
  db.prepare("UPDATE session SET expiresAt = ?").run(new Date(Date.now() + 20 * 864e5).toISOString());
  await page.waitForTimeout(1100);
  const renewed = page.waitForResponse((response) => response.url().endsWith("/get-session"));
  await page.goto(`${URL}/chart`);
  await (await renewed).finished();
  assert.ok((await cookieEnd()) > before, "session cookie renewed");

  // Admin panel
  await page.goto(`${URL}/settings/admin`);
  const sent = page.waitForRequest((request) => request.method() === "POST");
  await submit(page, "Add workout", { name: "Deadlift", group: "Back" }, "Deadlift added.");
  const addExercise = await sent;
  await submit(page, "Add workout", { name: "deadlift", group: "Back" }, "already exists.");
  // The form refuses other alphabets.
  for (const [title, name, text] of [["Add workout", "name", "深蹲"], ["Create user", "password", "كلمةالمرور"]]) {
    const field = card(page, title).locator(`[name=${name}]`);
    await field.fill(text);
    assert.ok(await field.evaluate((element) => element.validity.patternMismatch), text);
    await field.fill("");
  }
  await offline(() => submit(page, "Create user", { email: BOB, password: "bobspassword" }, "No connection"));
  await submit(page, "Create user", { email: BOB, password: "bobspassword" }, "created.");

  // Bob is not an admin
  const bob = await open();
  await signIn(bob.page, BOB, "bobspassword");
  await bob.page.waitForURL(`${URL}/dashboard`);
  await bob.page.goto(`${URL}/settings/admin`);
  await bob.page.waitForURL(`${URL}/settings`);
  assert.equal(await bob.page.locator("text=Admin panel").count(), 0);
  const createUser = await bob.context.request.post(`${URL}/api/auth/admin/create-user`, { headers: { origin: URL }, data: { email: "y@example.com", password: "password1", name: "y" } });
  assert.equal(createUser.status(), 403);
  // The admin's request, sent again with another name: refused for Bob, accepted for the admin.
  const { "next-action": action, "content-type": type } = addExercise.headers();
  const replay = (from, name) =>
    from.request.post(`${URL}/settings/admin`, { headers: { origin: URL, "next-action": action, "content-type": type }, data: addExercise.postData().replace("Deadlift", name), maxRedirects: 0 });
  await replay(bob.context, "From Bob");
  await replay(context, "From admin");
  await replay(context, "深蹲");
  await replay(context, "x'); DROP TABLE entry;--");
  assert.deepEqual(db.prepare("SELECT name FROM exercise ORDER BY name").all().map((row) => row.name), ["Deadlift", "From admin"]);

  // SQL in the sign-in form is only text, and nobody can rename themselves.
  for (const [path, data] of [["sign-in/email", { email: "a@example.com' OR '1'='1", password: "x' OR '1'='1" }], ["update-user", { name: "深蹲" }]]) {
    const response = await bob.context.request.post(`${URL}/api/auth/${path}`, { headers: { origin: URL }, data });
    assert.ok(response.status() >= 400, path);
  }

  // Workouts
  const day = `${URL}/workouts?date=2026-12-29`;
  await page.goto(day);
  await page.click("[aria-label='Add workout']");
  const dialog = await fillWorkout(page, "82.5");
  const save = () => dialog.locator("button:text-is('Add workout')").click();
  await offline(async () => { await save(); await page.waitForEvent("dialog").catch(() => {}); });
  const notSaved = ["Not saved. Check your connection, or reload the page."];
  assert.deepEqual(dialogs.splice(0), notSaved);
  assert.equal(await dialog.locator("[name=weight]").inputValue(), "82.5");
  await save();
  await page.waitForSelector("text=82.5 kg");
  await page.click("[aria-label='Edit Deadlift']");
  await dialog.locator("[name=weight]").fill("90");
  await dialog.locator("button:text-is('Save')").click();
  await page.waitForSelector("text=90 kg");
  await page.reload();
  await page.waitForSelector("text=90 kg");
  // Choosing a workout fills in the last numbers, but never over typed ones.
  await page.click("[aria-label='Add workout']");
  const choose = (name) => dialog.locator("[name=exercise]").selectOption(name);
  const weight = () => dialog.locator("[name=weight]").inputValue();
  await choose("Deadlift");
  assert.equal(await weight(), "90");
  await choose("From admin");
  assert.equal(await weight(), "");
  await dialog.locator("[name=weight]").fill("72.5");
  await choose("Deadlift");
  assert.equal(await weight(), "72.5");
  await dialog.locator("button:text-is('Cancel')").click();
  await bob.page.goto(day);
  await bob.page.waitForSelector("[aria-label='Add workout']");
  assert.equal(await bob.page.locator("text=90 kg").count(), 0);
  await page.goto(`${URL}/dashboard?date=2026-12-29`);
  await page.waitForSelector("[aria-label='2026-12-29, Back']");
  await page.goto(`${URL}/chart?date=2026-12-29`);
  await page.waitForSelector("main svg >> text=90");
  await page.goto(day);
  await page.click("[aria-label='Edit Deadlift']");
  await page.click("[aria-label='Delete workout']");
  await page.waitForSelector("text=90 kg", { state: "detached" });
  assert.deepEqual(dialogs.splice(0), ["Delete Deadlift?"]);

  // Passwords
  await page.goto(`${URL}/settings/admin`);
  const reset = { user: BOB, password: "resetpassword", repeat: "resetpassword" };
  await offline(() => submit(page, "Change user password", reset, "No connection"));
  await submit(page, "Change user password", reset, "Password changed for");
  await bob.page.goto(`${URL}/dashboard`);
  await bob.page.waitForURL(`${URL}/`);
  await bob.page.waitForTimeout(10_500); // Signing in is limited to 3 tries in 10 seconds.
  await signIn(bob.page, BOB, "resetpassword");
  await bob.page.waitForURL(`${URL}/dashboard`);
  await bob.page.goto(`${URL}/settings`);
  const own = { current: "resetpassword", password: "bobsnewpass", repeat: "bobsnewpass" };
  await submit(bob.page, "My account", { ...own, current: "wrong-password" }, "Invalid password");
  await submit(bob.page, "My account", own, "Password changed.");

  // Logging out, and a session that ends while the form is open
  await offline(async () => { await page.click("text=Log out"); await page.waitForTimeout(500); });
  assert.deepEqual(dialogs.splice(0), ["Could not log out. Try again."]);
  await bob.page.click("text=Log out");
  await bob.page.waitForURL(`${URL}/`);
  await bob.page.goto(day);
  await bob.page.waitForURL(`${URL}/`);
  await page.goto(day);
  await page.click("[aria-label='Add workout']");
  await fillWorkout(page, "70");
  // Bob signs in from another tab: the admin's open form must not save to Bob's account.
  const bobSignIn = await context.request.post(`${URL}/api/auth/sign-in/email`, { headers: { origin: URL }, data: { email: BOB, password: "bobsnewpass" } });
  assert.equal(bobSignIn.status(), 200);
  const refused = page.waitForEvent("dialog");
  await save();
  await refused;
  assert.deepEqual(dialogs.splice(0), notSaved);
  assert.equal(db.prepare("SELECT count(*) AS count FROM entry").get().count, 0);
  db.exec("DELETE FROM session");
  await save();
  await page.waitForURL(`${URL}/`);
  assert.deepEqual(dialogs, []);

  let last;
  for (let i = 0; i < 4; i++) last = await context.request.post(`${URL}/api/auth/sign-in/email`, { headers: { origin: URL }, data: { email: BOB, password: "wrong-password" } });
  assert.equal(last.status(), 429);
}

try {
  await new Promise((resolve, reject) => {
    server.stdout.on("data", (text) => String(text).includes("Ready") && resolve());
    server.on("exit", () => reject(new Error("The server did not start. Is port 3100 in use?")));
  });
  browser = await chromium.launch({ channel: process.platform === "win32" ? "msedge" : "chrome" });
  await run();
  if (!process.exitCode) console.log("ok");
} finally {
  await browser?.close();
  db.close();
  if (server.exitCode === null) {
    const stopped = new Promise((resolve) => server.once("exit", resolve));
    server.kill();
    await stopped;
  }
  rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
