# Issue: App launcher tiles repeat letters

## Status: OPEN
## Priority: P4: the names are under the tiles, so nothing is ambiguous
## Bet: finopsbricks
## App: console.finopsbricks.com (`apps.js`) and lib-ui (`AppLauncher`)

## Summary

Tiles show a one-letter monogram: Statements and Snapshots are both "S", Transactions and Tally
both "T".

## What We Hit

The launcher in production, 2026-12-09.

## Why It Matters

Recognising an app at a glance is what a launcher is for.

## Workaround

Read the label.

## Proposal

Real icons per app: design-director sets the icon style, Console's `/api/v1/apps` serves an
icon per app, and `AppLauncher` shows it in place of the monogram.
