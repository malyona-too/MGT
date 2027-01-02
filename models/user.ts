/** Returns the problem with a new password, or null when it is fine. */
export function newPasswordError(password: string, repeated: string) {
  return password === repeated ? null : "The new passwords do not match.";
}

export type UserOption = { id: string; email: string };
