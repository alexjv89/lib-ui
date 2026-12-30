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

The `Button` `link` variant (`text-primary`, no fill) fails too: 3.76:1 on white. ux-designer's axe
run during the Orchestrator's line-page work, 2026-12-30 (the work: assemblyline
`apps/orchestrator.assemblyline.sh/docs/wip/line-page-in-layers.md`). The page's retired-bins toggle
uses `variant="ghost"` with `text-foreground`, which passes. Every `variant="link"` button has the problem.

## Why It Matters

Every app that colours links or text with `text-primary` fails the same check.

## Workaround

Use `text-foreground` (with underline) for links that must pass.

## Proposal

Raise the `primary` text value in lib-ui's tokens to one that passes on both backgrounds; check
with design-director, since it changes the brand blue.

design-standards decision `0009` (`docs/decisions/0009-primary-blue-passes-aa-as-text-and-fill.md`)
has the values and the contrast table: light `--primary` #135bf9 (5.40:1 as text), dark #51a2ff with
navy text. It is Proposed and waits for Alex's choice. When he approves it, the token change fixes
this issue, the `link` variant and `docs/wip/primary-button-contrast.md` together.
