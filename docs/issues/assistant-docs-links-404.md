# Issue: assistant's home page links to `/docs`, which doesn't exist

## Status: OPEN
## Priority: P3: every visitor who clicks Docs on assistant.finopsbricks.com gets a 404; the rest of the page works
## Bet: none
## App: assistant.finopsbricks.com

## Summary

assistant has no docs pages (`src/app` has no `docs` folder), but its marketing page and navbar link to
`/docs`, and the middleware lists `/docs` as a public route.

## What We Hit

Smoke check after the theme rollout, 2026-12-12: `curl https://assistant.finopsbricks.com/docs` returns 404.
Links: `src/app/(marketing)/page.jsx` lines 28 and 85, `src/components/PublicNavbar.jsx` line 13;
`src/middleware.js` line 10 lists it. The live home page renders three `href="/docs"` links.

## Why It Matters

A broken Docs link on the landing page reads as an unfinished product to the people evaluating it.

## Workaround

None.

## Proposal

Either add docs the way the template-based apps do (app-template's `src/app/docs` and `content/docs`), or
remove the three links and the `/docs` public route until there are docs. Decide in assistant;
landing-page-designer owns the marketing page.
