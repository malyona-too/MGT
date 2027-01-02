# Malyona Gym Tracker

Log gym workouts and see them in a calendar and a chart.

## Getting Started

You need Node.js 24 or newer. The first time, create the database and your admin account:

```bash
npm install
npm run setup -- you@example.com
```

It prints the password to sign in with. Then run the development server:

```bash
npm run dev
```

- Data is stored in `mgt.db` (SQLite). Set `DATABASE_FILE` in `.env` to store it elsewhere.
- `BETTER_AUTH_URL` in `.env` must be the address you open in the browser, or signing in is refused.
- `npm test` runs the quick tests. `npm run e2e` builds the app and tests it in Edge (Chrome on Mac and Linux), with a temporary database.
- Locked out? Run setup again with another email to get a new admin account.

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Deploy

Use a server with a disk that is kept between deploys. Vercel does not keep local files, so the SQLite database would be lost there.

On the internet, put a reverse proxy such as [Caddy](https://caddyserver.com) in front. It adds https, and it tells the app each visitor's real address, which the limit on password guesses depends on. This is a complete `Caddyfile`:

```
gym.example.com {
	reverse_proxy localhost:3000
}
```

- Set `BETTER_AUTH_URL=https://gym.example.com` in `.env`.
- Start the app with `npm start -- -H 127.0.0.1`, so nobody can go around the proxy.
- With another proxy, make it replace the `X-Forwarded-For` header. A visitor who can set it can guess passwords without limit.
