# Issue: The theme scoping hasn't been checked signed in, in production

## Status: OPEN
## Priority: P3: public pages are verified light in all 11 apps; only the signed-in side is unconfirmed, and a fault there is cosmetic
## Bet: none
## App: lib-ui (`ThemeProvider`), if the check finds anything

## Summary

lib-ui 0.17.0 forces light outside each app's `APP_ROUTES`. Public pages were checked in production in all
11 apps (their theme script forces light). The signed-in side was checked only locally on
`/user/preferences`, without a real session, because console wasn't running.

## What We Hit

ux-designer's verification on 2026-12-11 (statements, production build): checks 2 to 5 used
`/user/preferences` in place of `/orgs/<o_id>`. The Theme menu and toasts were checked by reading the code,
not in a browser. Client navigation `/` → app showed no light frame on that small page; a heavy `/orgs` page
could commit differently (next-themes applies the class in an effect).

## Why It Matters

If any of these is off, a Dark user sees it on every visit: a light flash entering the app, a Theme menu
that shows the wrong choice, or light toasts.

## Workaround

None needed until a check fails.

## Proposal

Alex, signed in on Dark in production on any app (statements first): on `/orgs/<o_id>`, the Theme menu shows
Dark and a toast (any save) is dark; go to `/` (logo or a docs link) and back to `/orgs` and watch for a
light flash. If all pass, delete this issue. If the flash shows, fix it in lib-ui `ThemeProvider`.
