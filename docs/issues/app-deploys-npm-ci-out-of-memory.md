# Issue: App deploys fail when the server's `npm ci` runs out of memory

## Status: OPEN
## Priority: P2: a failed deploy leaves the new build on disk with the old process running, so the app is down until someone re-runs it
## Bet: finopsbricks
## App: each app's `.github/workflows/deploy-main.yml` (app-template first)

## Summary

The deploy job runs `npm ci --include=optional` on the EC2 server, and the kernel kills it (exit 137).
The job stops after rsync has already copied the new `.next`, so the running process serves pages
whose static assets are gone.

## What We Hit

During the app-launcher rollout (2026-12-09):
- ledger `48281686208`: killed; production returned 400 on `/_next/static` and showed "Application error" until the re-run.
- mail `48303394878` and timelog `48303858663`: `Killed npm ci --include=optional`, `exit code 137`,
  with 12 app deploys running at once.
A re-run of the failed job passed each time.

## Why It Matters

Any deploy can take an app down, and nothing brings it back on its own. Deploying several apps
together makes it more likely.

## Workaround

Watch every deploy (`ship` skill) and `gh run rerun <id> --failed` on exit 137.

## Proposal

Change the deploy workflow so a failed install can't leave a half-updated app, e.g. install
before rsyncing the new build, or build into a release folder and switch a symlink only on
success. Add swap to the server, or `--prefer-offline` and a lower `npm ci` concurrency.
A workflow change touches production deploys: Alex reviews the diff first.
