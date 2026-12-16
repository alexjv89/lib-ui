# Issue: gst-india and the suspended apps still install lib-ui as `@fob/lib-ui` from git tags

## Status: OPEN
## Priority: P4: every pin still installs and nobody runs these apps; it's upkeep
## Bet: none
## App: gst-india and `finopsbricks/apps/_suspended/*`

## Summary

lib-ui 0.17.0 is `@alexjv89/lib-ui` on npm. Every live app with a repo has moved to it (the last 13 on
2026-12-15, pushed 2026-12-16; see [move-to-alexjv89](../wip/move-to-alexjv89.md)). Only these are left:

| App | Pin |
|---|---|
| `finopsbricks/apps/gst-india.finopsbricks.com` | `github:finopsbricks/lib-ui#v0.9.3` (no `.git` on the Mac) |
| `finopsbricks/apps/_suspended/` docs, fetch, `txn.finopsbricks.com.OLD` (no `.git`) | `github:finopsbricks/lib-ui#v0.4.x` (billing and chat moved to `^0.17.1` on 2026-12-16) |

## Why It Matters

- The `finopsbricks/lib-ui` redirect must stay alive for these apps.
- `ThemeProvider`'s `appPaths` can be made required only once none of them would be built again
  without it.

## Workaround

None needed: the git pins install through the redirect.

## Proposal

Move gst-india where its repo lives, and a suspended app when it is revived, with the steps in
`CHANGELOG.md` 0.17.0. Install the new package before uninstalling `@fob/lib-ui`, so npm keeps the
app's Radix versions (a fresh resolve to `@radix-ui/react-dialog` 1.3.4 / `react-select` 2.4.4 broke
Select-inside-Dialog story tests in console.finopsbricks.com).
