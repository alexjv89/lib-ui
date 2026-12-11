# Renew the Session Cookie from Every App

## Status: IN PROGRESS (~90%): shipped everywhere except gst-india; checking in production
## Priority: P2: users who rarely open console are signed out every 14 days, even while using the apps daily; signing in again works
## Bet: none

Every app's middleware checks the session with console about once a day and passes console's
renewed `session_token` cookie on to the browser. Then the cookie slides forward as long as the
user uses any app, not only when they sign in at console. The helper lives in lib-ui as a
server-only subpath (`@fob/lib-ui/auth/middleware`), like `@fob/lib-ui/umami/server`.

---

## Problem Statement

Alex is asked to sign in again on finopsbricks.com and internalops.ai apps even when they used
them recently. Cause, read from the code (2026-12-11):

1. Console's BetterAuth sessions last 14 days (`SESSION.EXPIRES_IN`), with `updateAge` of 1 day
   (`console.*/src/lib/config/constants.js:13`).
2. Apps check a session from **their server**: `src/lib/auth/server.js` forwards only the
   `session_token` cookie to console's `/api/auth/get-session`.
3. When the session is more than a day old, `get-session` moves `expiresAt` in the database
   forward to 14 days from now and replies with a `Set-Cookie` carrying a fresh 14-day `Max-Age`
   (`better-auth/dist/api/routes/session.mjs:206-219`, `cookies/index.mjs:123`).
4. The app's server ignores that `Set-Cookie`. The browser cookie keeps the `Max-Age` console gave
   it at sign-in.
5. On day 14 the browser deletes the cookie. The middleware sees no cookie and sends the user to
   `/login`, though the database session is still valid.

So the session slides forward only in the database. The cookie renews only when the browser
itself talks to console, which happens at sign-in and on some console pages.

Reproduced against a local console in Phase 0.

## Proposed Solution

Each app's `src/middleware.js` already runs on every protected route and reads the session
cookie. Add one step there, through a lib-ui helper:

```js
import { renewSessionCookie } from '@fob/lib-ui/auth/middleware';

// after the "no cookie → redirect to /login" check
const response = NextResponse.next();
await renewSessionCookie(request, response, {
  auth_url: process.env.AUTH_SERVICE_URL,
  cookie_prefix: 'finopsbricks', // 'internalops' on internalops.ai apps
});
return response;
```

What `renewSessionCookie` does:

1. **At most once a day per browser per app.** If the marker cookie
   `<prefix>.session_renewed` is present, it returns at once and makes no network call. The
   marker is host-only (each app keeps its own), `HttpOnly`, and lasts 1 day (`max_age_sec`
   option, default `86400`, matching console's `updateAge`).
2. Otherwise it calls `${auth_url}/api/auth/get-session` and forwards **only** the
   `session_token` cookie, with its full name including any `__Secure-` prefix. It does not
   forward `session_data`, so BetterAuth reads the database and can refresh instead of answering
   from the 5-minute cookie cache. This is the same call `auth()` makes, so console needs no
   change.
3. It copies every `Set-Cookie` from console's reply onto `response`
   (`headers.getSetCookie()`). That covers the renewed `session_token` and the `session_data`
   cache. If the session is dead, it also covers the expiring cookies, so a session revoked in
   console also logs the browser out here.
4. It sets the marker, but only when console answered (2xx). On a network error, a timeout or a
   5xx it sets nothing and returns, so the request goes on and the next request tries again.
   **The helper never throws and never blocks the page.** A short timeout (2 s) keeps a slow
   console from stalling the app.

It uses only Web APIs (`fetch`, `Headers`, `AbortController`) and takes the request and response
as arguments, so lib-ui gets no `next` dependency.

### Why lib-ui

- Every app with sign-in already installs it, and there is a precedent for server-only code in it
  (`./umami/server`).
- The alternative, a new `@fob/lib-auth` package, means a new repo, CI and a dependency in every
  app for one function. Revisit if more auth code moves into shared code
  (`principles/abstraction-earns-its-keep.md`). The rest of `src/lib/auth/server.js` and the
  middleware cookie lookup are also duplicated in every app, but this WIP doesn't move them.
- Cost: lib-ui is "the UI library", and auth code there is a slight misfit. The subpath name
  `auth/middleware` keeps it apart from components.

### Decisions

- **The middleware, not `auth()`, renews the cookie.** Server components can't set cookies, and
  `auth()` is called from layouts and pages. Middleware runs before them and can.
- **Use a daily marker, not a call on every request.** The middleware does no network I/O today.
  One call per app per browser per day adds almost no load, and console's `/get-session` is
  already exempt from rate limiting (`docs/decisions/0001` in console).
- **Use `AUTH_SERVICE_URL` (server-side), not `NEXT_PUBLIC_AUTH_SERVICE_URL`.** It is the same
  URL `auth()` calls. Phase 2 checks that it reaches middleware at runtime on our self-hosted
  Next (see Open questions).
- **Keep the cookie `Domain`.** Console's `Set-Cookie` carries `Domain=.finopsbricks.com` (or
  `.internalops.ai`), so a subdomain app may set it and the browser updates the one shared cookie.

### Open questions (answered in Phase 2: both yes)

- Next 15 self-hosted: does middleware see `process.env.AUTH_SERVICE_URL` at runtime, or only
  values inlined at build time? If only inlined, use `NEXT_PUBLIC_AUTH_SERVICE_URL`, which the
  middleware already uses for the login redirect.
- Does `response.headers.getSetCookie()` exist in the middleware (edge) runtime on our Next
  versions (15.0.8 to 15.5)? If not, fall back to splitting `headers.get('set-cookie')`.

### Out of scope (noted, not solved)

- **Console's own pages** may not renew the cookie either: their server components call
  `auth.api.getSession()` without a way to set cookies. Nobody has seen this cause a problem,
  since the apps carry the renewal once this ships. Revisit if it comes up.
- **Revocation lag:** apps still trust the cookie for up to 5 minutes (cookie cache). The behavior
  stays the same.
- **The marker cookie lacks `Secure` in production.** The helper decides from `request.url`, and
  behind the TLS proxy that URL is `http:`. The marker only holds `1` and protects nothing. Fix it
  with the next lib-ui change (read `x-forwarded-proto`, or set `Secure` unless the host is
  localhost); it isn't worth redeploying 14 apps for.
- **Different lib-ui pins per app** (0.9.1 to 0.15.0): an app on an old pin gets every change
  since its pin when it upgrades. This is handled per app in Phase 3, not fixed in general.

## Implementation Phases

### Phase 0: Confirm the cause ✅
- [x] Reproduced against a local console.internalops.ai (2026-12-11, test user
      `session-test@example.com` in `internalops_console_dev`): signed in, which set
      `session_token` with `Max-Age=1209600`. Then moved the session's `expires_at` to 11 days
      ahead to make it 3 days old, and called `get-session` the way `auth()` does, forwarding only
      `session_token`. Console answered 200, moved `expires_at` to 14 days from now, and sent
      `Set-Cookie: internalops.session_token=…; Max-Age=1209599` plus `session_data`. Only the
      caller receives that header, and `auth()` drops it.
- [ ] Optional, in production: the browser cookie's Expires date should be earlier than
      `auth.sessions.expires_at` for the same session. Not needed to go on.

### Phase 1: Helper in lib-ui ✅
- [x] `src/auth/middleware.js`: `renewSessionCookie(request, response, { auth_url, cookie_prefix, max_age_sec })`, `// @ts-check` + JSDoc
- [x] `package.json` exports: `"./auth/middleware": "./src/auth/middleware.js"`
- [x] `tests/auth/middleware.test.js` (node --test, mocked `fetch`, 11 tests, all pass), added to `test:unit`:
  - marker present → no fetch, response untouched
  - no marker, 200 with `Set-Cookie` → cookies copied and marker set
  - forwards only `session_token`, keeping the `__Secure-` prefix, never `session_data`
  - 5xx / network error / timeout → no cookies, no marker, no throw
  - 200 with expiring cookies (dead session) → copied as-is
- [x] Docs: an "Auth" entry in `CLAUDE.md`, next to the Analytics and Docs subpaths. The README
      lists no subpaths, so nothing was added there.
- [x] CHANGELOG and `package.json` set to `0.16.0`. The `v0.16.0` tag waits for the Phase 2
      local check, which tests the runtime questions in a real Next middleware.
- Note: `tests/docs/*` fail on this Mac because `gray-matter` is missing from local
  `node_modules`. They failed before this change too.

### Phase 2: First app, timelog (internalops.ai) ✅
- [x] Answered the open questions in timelog's real middleware (`next build && next start`,
      Next 15.5.14, helper copied into `node_modules` before the tag existed):
  - `process.env.AUTH_SERVICE_URL` is read at runtime. The bundle keeps the reference, and
    starting with a different value took effect without a rebuild.
  - `getSetCookie()` and `AbortSignal.timeout` work in the middleware runtime.
  - A session 3 days old, no marker: the response carried the renewed `session_token`
    (`Max-Age=1209599`, `Domain=localhost`), `session_data`, and the marker. The database
    `expires_at` moved to 14 days from now.
  - Marker present: the middleware set no cookies.
  - Unknown token: console answered 200 with no cookies, the marker was set, and the page sent
    the user to sign in as before.
  - Console unreachable: the protected page waited 2.0 s, set nothing and rendered. Unprotected
    pages are unaffected.
- [x] Tag lib-ui `v0.16.0`
- [x] Bump `@fob/lib-ui` to `v0.16.0`. Use `npm install github:finopsbricks/lib-ui#v0.16.0`:
      editing `package.json` and running `npm install` updates the lockfile pin but leaves 0.15.0
      installed
- [x] `src/middleware.js`: call `renewSessionCookie` just before the final `NextResponse.next()`, with prefix `internalops` (timelog `57ba250`); build and lint pass
- [x] Local check: done above by aging the session in the database instead of shortening the
      session config. That tests the same refresh path with no temporary code changes.
- [x] Shipped with the rest at the end of Phase 3 (CI, Deploy Main, smoke check green). The
      next-day production check is in Phase 4. To check: confirm the next day in production that the cookie's
      Expires date has moved forward

### Phase 3: Roll out to the other apps ✅
Each app: fast-forwarded to origin, added the call just before the final `NextResponse.next()`
(after the "no cookie → login" check), ran `npm install github:finopsbricks/lib-ui#v0.16.0`
(the lockfile change is only the lib-ui pin), and `next build` + eslint pass locally (2026-12-11).
- [x] app-template (`ba2ef44`, so new apps start with it)
- [x] ledger `c158d8a`, txn `0cdd85c9`, statements `954c84e1`, documents `4e0ac5f`, mail `40e3715`,
      mdm `8e6ca00`, snapshots `44718cb`, tally `803e49b`, vendors `09370ba`, assistant `f55f866`
- [x] orchestrator `7fcb10f1` (from v0.12.1: the only behavior change since then is `AppLauncher`
      with `orgId`, which orchestrator doesn't use)
- [x] tne.internalops.ai `9efe91f` (prefix `internalops`)
- [x] Pushed all, plus timelog, lib-ui and both console guides (2026-12-11). CI and Deploy Main
      passed for every app. Production smoke check on all 13 apps plus timelog: `/orgs` with no
      cookie still redirects (307) to console's login. With a fake `__Secure-<prefix>.session_token`
      the response sets `<prefix>.session_renewed`, which means the middleware reached console with
      a 2xx (`AUTH_SERVICE_URL` works in production). `/` answers 200.
- [ ] ⚠️ gst-india: **not done**. The folder has no `.git`, so there's no repo to ship from here.
      Find where its repo lives, then apply the same change.

Skipped:
- console.finopsbricks.com, console.internalops.ai (they issue the cookie)
- finopsbricks.com, internalops.ai, fob-watch, tally-sync (no sign-in middleware)
- timelog-ready-time-range (looks like a copy of timelog: confirm, then delete or ignore)

### Phase 4: Close 🔄
- [ ] From 2026-12-12: in the browser, a FinOpsBricks app's `__Secure-finopsbricks.session_token`
      Expires date should be about 14 days from the last app visit, not from the last sign-in
- [ ] Two weeks after Phase 3, confirm with Alex that no unexpected sign-ins have happened
- [x] Update `docs/guides/integrate-nextjs-app.md` in both consoles: new apps call the helper (console.finopsbricks.com `2e90596`, console.internalops.ai `3dbc20e`)
- [ ] Delete this WIP

## Related Files

- `src/umami/server.js` - Precedent for server-only code in lib-ui
- `finopsbricks/apps/console.finopsbricks.com/src/lib/auth/index.js` - BetterAuth session config (same in console.internalops.ai)
- `finopsbricks/apps/console.finopsbricks.com/src/lib/config/constants.js` - `SESSION` durations
- `<app>/src/middleware.js` - Where each app calls the helper
- `<app>/src/lib/auth/server.js` - `auth()`: the server-side `get-session` call whose `Set-Cookie` is lost today
- `node_modules/better-auth/dist/api/routes/session.mjs` - `get-session` refresh logic (v1.4.18)
