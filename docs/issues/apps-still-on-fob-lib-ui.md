# Issue: gst-india and the suspended apps still install lib-ui as `@fob/lib-ui` from git tags

## Status: OPEN
## Priority: P4: every pin still installs and nobody runs these apps; it's upkeep
## Bet: none
## App: gst-india and `finopsbricks/apps/_suspended/*`

## Summary

lib-ui moved from `finopsbricks/lib-ui` to `alexjv89/lib-ui` (2026-12-11) and is `@alexjv89/lib-ui` on
npm from 0.17.0. Every live app is on `^0.17.1`, pushed and deployed (checked 2026-12-16; the move's WIP
is closed, its history is in git: `docs/wip/move-to-alexjv89.md` before `docs: remove completed WIP`).
Only these are left:

| App | Pin |
|---|---|
| `finopsbricks/apps/gst-india.finopsbricks.com` | `github:finopsbricks/lib-ui#v0.9.3` (no `.git` on the Mac) |
| `finopsbricks/apps/_suspended/` docs, fetch, `txn.finopsbricks.com.OLD` (no `.git`) | `github:finopsbricks/lib-ui#v0.4.x` (billing and chat moved to `^0.17.1` on 2026-12-16) |

Also left from the move (2026-12-16):
- timelog's `ready-time-range` branch (in the timelog repo, head `b8e6a3c`, no upstream) holds the move to
  0.17.0 (`578274f`) and is 3 ahead of `main`. Its lockfile will conflict with main's on merge. The
  branch owner decides whether to push, rebase or drop it.
- Two questions from the move that Alex has not decided: should `docs/wip/` and `docs/issues/` about
  FinOpsBricks apps stay in this repo, and should `lib-worker` (also public) get the same evaluation?

## Why It Matters

- The `finopsbricks/lib-ui` redirect must stay alive for these apps: never create a new repo named
  `finopsbricks/lib-ui`.
- `ThemeProvider`'s `appPaths` can be made required only once none of them would be built again
  without it.

## Workaround

None needed: the git pins install through the redirect.

## Proposal

Move gst-india where its repo lives, and a suspended app when it is revived, with the steps in
`CHANGELOG.md` 0.17.0, straight to `^0.17.1` (0.17.1 fixes a Select inside a Dialog leaving the dialog
`aria-hidden` on Radix Select ≥ 2.3.0). Install the new package before uninstalling `@fob/lib-ui`, so the
lockfile changes only lib-ui. Run `npm ci` on Node 24: npm 10 (Node 22) rejects some lockfiles that
npm 11 accepts (seen in app-template, 2026-12-16).
