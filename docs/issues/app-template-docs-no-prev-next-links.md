# Issue: Template-based apps' docs pages have no previous/next links

## Status: OPEN
## Priority: P3: navigation polish; the sidebar reaches every page
## Bet: none
## App: apps/app-template (then the apps built from it)

## Summary

finopsbricks.com and assemblyline.sh end each docs page with previous/next links in sidebar
order. app-template and the 13 apps built from it don't, so a reader goes back to the sidebar
for the next page.

## What We Hit

Noticed while moving every app to `@fob/lib-ui/docs` (WIP `shared-docs-module`, last version
`3063634`, 2026-12-01). Since lib-ui `0.12.0`, `createDocs(...).getReadingOrder()` returns the
sidebar pages in `_meta.json` order, the data the links need; app-template's `src/lib/docs.js`
doesn't export it yet.

## Why It Matters

Docs read in sequence (Quick Start, then the API basics) are easier to follow with a "Next" link
at the end. The apps' docs behave differently from finopsbricks.com's and assemblyline.sh's.

## Workaround

Use the sidebar.

## Proposal

The `ux-designer` agent adds the links to app-template's `src/app/docs/[...slug]/page.jsx` (and the
docs home) from `getReadingOrder()`, with before/after screenshots and a regression story, then
rolls them out to the template-based apps.
