import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  plugins: [adminClient()],
  fetchOptions: {
    // Without a connection, fetch throws. Callers only handle error responses, so give them one.
    customFetchImpl: (input, init) =>
      fetch(input, init).catch(() => Response.json({ message: "No connection. Check it and try again." }, { status: 503 })),
  },
});
