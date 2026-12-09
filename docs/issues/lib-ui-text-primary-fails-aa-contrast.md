# Issue: `text-primary` links fail AA contrast

## Status: OPEN
## Priority: P3: links are readable but below WCAG AA
## Bet: finopsbricks
## App: lib-ui (tokens)

## Summary

axe flags `text-primary` text: `#2b7fff` on white, and `#155dfc` on the dark popover, are both
under 4.5:1.

## What We Hit

The app launcher's stories (Phase 3 of the app-launcher WIP, 2026-12-09). The launcher's footer link
uses `text-foreground` to pass.

## Why It Matters

Every app that colours links or text with `text-primary` fails the same check.

## Workaround

Use `text-foreground` (with underline) for links that must pass.

## Proposal

Raise the `primary` text value in lib-ui's tokens to one that passes on both backgrounds; check
with design-director, since it changes the brand blue.
