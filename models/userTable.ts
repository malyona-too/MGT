import { db } from "../lib/db.ts";
import type { UserOption } from "./user";

export const listUsers = () =>
  db.prepare("SELECT id, email FROM user ORDER BY email").all().map((row) => ({ ...row }) as UserOption);
