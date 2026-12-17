# Mark the Session-Renewal Marker Cookie Secure

## Status: NOT STARTED
## Priority: P4: no user is affected; the marker only holds `1` and protects nothing
## Project: platform
## Bet: none

`renewSessionCookie` (lib-ui v0.16.0) sets a `<prefix>.session_renewed` marker cookie so that
apps ask console at most once a day. In production it is set without `Secure`. Make it `Secure`
on https, and ship it with the next lib-ui change rather than on its own.

---

## Problem Statement

Seen in the production smoke check after the session-cookie-renewal rollout (2026-12-11):

```
set-cookie: internalops.session_renewed=1; Max-Age=86400; Path=/; HttpOnly; SameSite=Lax
```

The helper adds `Secure` only when `new URL(request.url).protocol === 'https:'`
(`src/auth/middleware.js`). Our apps run behind nginx, which ends TLS and proxies plain http to
Next, so the middleware sees an `http:` URL even when the browser used https.

Why it's P4: the cookie holds `1` and grants nothing. If it leaked or was forged, the worst result
is one skipped or one extra renewal call for a day. It's still worth fixing so all our cookies
are `Secure` on https and nobody has to explain the exception again in a cookie or security
review.

## Proposed Solution

Decide https from the `X-Forwarded-Proto` header first, then fall back to the URL:

```js
const proto = request.headers.get('x-forwarded-proto') || new URL(request.url).protocol.replace(':', '');
const secure = proto === 'https' ? '; Secure' : '';
```

- Every app's prod nginx config already sends `proxy_set_header X-Forwarded-Proto $scheme;`
  (checked for ledger, txn, statements, timelog, tne in
  `finopsbricks/ops/devops/apps/*/prod/nginx.conf`; the standard block is in
  `ops/devops/docs/infrastructure/nginx-configs.md`).
- Local dev over http (`localhost`, `*.local.finopsbricks.com`) has no header and an `http:` URL,
  so the marker stays non-`Secure` and the browser keeps it, as it does today.
- Rejected: "always `Secure` unless the host is localhost". It breaks local dev on
  `*.local.finopsbricks.com`, which is plain http: the browser would drop the marker, and every
  request would call console.

## Implementation Phases

### Phase 1: lib-ui ❌
- [ ] `src/auth/middleware.js`: read `x-forwarded-proto` as above
- [ ] `tests/auth/middleware.test.js`: an http URL with `x-forwarded-proto: https` sets `Secure`;
      an http URL with no header leaves it off (the existing test); an https URL sets it (existing)
- [ ] CHANGELOG under the release it ships with (patch bump if it ships alone)

### Phase 2: Roll out with the next lib-ui bump ❌
- [ ] No app code changes: each app picks it up when it next moves its lib-ui pin
- [ ] After the first app ships, smoke check `curl -D - https://<app>/orgs -H "Cookie: __Secure-<prefix>.session_token=fake"`
      shows `<prefix>.session_renewed=1; …; Secure`
- [ ] Delete this WIP once the apps listed in `session-cookie-renewal.md` Phase 3 are on that version

## Related Files

- `src/auth/middleware.js` - `renewSessionCookie`, where the `Secure` flag is decided
- `tests/auth/middleware.test.js` - its unit tests
- `docs/wip/session-cookie-renewal.md` - the work that added the marker
- `finopsbricks/ops/devops/apps/<app>/prod/nginx.conf` - sets `X-Forwarded-Proto`
