import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins";
import { db } from "./db.ts";

export const auth = betterAuth({
  database: db,
  // Only an admin creates accounts.
  emailAndPassword: { enabled: true, disableSignUp: true },
  // How long "Keep me signed in" lasts. Without it, the session ends with the browser.
  session: { expiresIn: 60 * 60 * 24 * 30 },
  // The app has no screen to change your own name, so nobody can send one unchecked.
  disabledPaths: ["/update-user"],
  plugins: [admin()],
});
