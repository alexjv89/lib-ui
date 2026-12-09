# Issue: statements renders its own copy of `AppBreadcrumbs`

## Status: OPEN
## Priority: P3: statements misses lib-ui's top-bar fixes unless someone copies them across
## Bet: finopsbricks
## App: statements.finopsbricks.com

## Summary

`statements.finopsbricks.com/src/components/AppBreadcrumbs.jsx` is a local copy (it adds the
upload `FileDropzone`) used by 42 files. It got the app launcher through `AppHeaderActionsSlot`
(lib-ui 0.13.2), but not lib-ui 0.13.1's one-line trail, so long trails still wrap at 640–880px there.

## What We Hit

The app-launcher rollout (2026-12-09) needed lib-ui 0.13.2 only to reach this copy.

## Why It Matters

Each top-bar change in lib-ui has to be repeated here by hand.

## Workaround

Copy the change across when it matters.

## Proposal

Give lib-ui's `AppBreadcrumbs` a way to take the upload button (e.g. through the actions slot,
from statements' org layout), then delete the copy.
