# Issue: Tally's link page lists every org

## Status: OPEN
## Priority: P3: a Tally connector can be linked to an org with Tally turned off, which then refuses its pages
## Bet: finopsbricks
## App: tally.finopsbricks.com (`src/app/link/page.jsx`, `src/app/link/action.js`)

## Summary

Each app's `/orgs` page and sidebar switcher list only the orgs where the app is on and the user
can open it (`GET /api/orgs?app=<slug>`, console `org-list-per-app.md`, shipped 2026-12-10).
Tally's `/link` page, where a Tally connector picks its org, still calls `/api/orgs` unfiltered.

## What We Hit

Noticed while rolling out the filtered org lists, 2026-12-10. Not hit by a user yet.

## Why It Matters

A connector linked to an org with Tally off syncs into an org whose Tally pages show
`AppNotEnabled`.

## Workaround

Turn Tally on for the org in Console.

## Proposal

Send `?app=tally` from both `/link` fetches; when the list is empty, say so as `/orgs` does.
