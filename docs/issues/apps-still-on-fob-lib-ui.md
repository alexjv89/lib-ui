# Issue: About 20 apps still install lib-ui as `@fob/lib-ui` from git tags

## Status: OPEN
## Priority: P4: every pin still installs and none of these apps has the dark-public-page bug; it's upkeep
## Bet: none
## App: each app below (`package.json`, imports, `next.config` `transpilePackages`, `globals.css`)

## Summary

lib-ui 0.17.0 is `@alexjv89/lib-ui` on npm. statements and the 10 template-based FinOpsBricks apps moved
on 2026-12-12 (`statements.finopsbricks.com/docs/wip/theme-scope-app-area-only.md`, now deleted). The
rest still install `@fob/lib-ui` from `github:` tags, so lib-ui has two names in use until they move.

## What We Hit

`package.json` pins on 2026-12-12. None of these renders `ThemeProvider`, so none has the theme bug:

| App | Pin |
|---|---|
| `finopsbricks/apps/console.finopsbricks.com` | `github:alexjv89/lib-ui#v0.10.1` |
| `finopsbricks/apps/finopsbricks.com` | `#v0.12.1` |
| `finopsbricks/apps/fob-watch` | `#v0.9.1` |
| `finopsbricks/apps/gst-india.finopsbricks.com` | `github:finopsbricks/lib-ui#v0.9.3` (old URL, through the redirect) |
| `finopsbricks/apps/internalops.ai` | `#v0.12.1` |
| `finopsbricks/apps/mdm.finopsbricks.com` | `#v0.16.0` |
| `finopsbricks/apps/tally-sync` | `#v0.13.1`; also `@fob/lib-tally-mirror#v0.6.0`, whose components import `@fob/lib-ui` (v0.7.0 imports `@alexjv89/lib-ui`) |
| `internalops/apps/console.internalops.ai` | `#v0.10.1` |
| `internalops/apps/timelog.internalops.ai` | `#v0.16.0` |
| `internalops/apps/tne.internalops.ai` | `#v0.16.0` |
| `internalops/apps/timelog.internalops.ai-ready-time-range` | `#v0.9.1` |
| `assemblyline/apps/assemblyline.sh` | `#v0.12.1` |
| `assemblyline/apps/orchestrator.assemblyline.sh` | `#v0.12.3` |
| `assemblyline/apps/control-room` | `#v0.9.1` |
| `alex/design-standards` | `#v0.9.3` |
| `finopsbricks/apps/_suspended/*` (6 apps) | `github:finopsbricks/lib-ui#v0.4.x` |

## Why It Matters

- Two names for one library: docs, examples and searches have to mention both until these move.
- The `finopsbricks/lib-ui` redirect must stay alive for gst-india and the suspended apps.
- `ThemeProvider`'s `appPaths` can't become required (so no new app can theme its public pages) until every
  app that renders `ThemeProvider` passes it. Today all of those already do.

## Workaround

None needed: the git pins install as before.

## Proposal

Move each app at its next lib-ui bump, with the steps in `CHANGELOG.md` 0.17.0 (rename imports,
`transpilePackages`, the `globals.css` `@import` and `@source` paths, jest `transformIgnorePatterns` and
storybook config; if it renders `ThemeProvider`, pass `appPaths`). tally-sync takes lib-tally-mirror
`v0.7.0` in the same change. Suspended apps move when revived. Once no app is left on `@fob/lib-ui`,
consider making `appPaths` required.
