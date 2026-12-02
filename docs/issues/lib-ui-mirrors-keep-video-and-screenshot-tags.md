# Issue: Docs mirrors carry `<Video>` and `<Screenshot>` tags as raw JSX

## Status: OPEN
## Priority: P3: only finopsbricks.com's mirrors, and every tag is a placeholder with no media yet
## Bet: none
## App: lib/lib-ui (`docAsMarkdown` in `src/docs/docs.js`)

## Summary

`docAsMarkdown` turns `<Callout>` into a blockquote, but leaves `<Video>` and `<Screenshot>` in
the `/docs/md/*` mirrors as written. An agent reading a mirror gets JSX it can't render.

## What We Hit

Noticed while comparing every app's mirrors for the shared docs module (WIP `shared-docs-module`,
last version `3063634`, 2026-12-01). Only finopsbricks.com uses the tags: 15 `<Video title="…" />`
and 5 `<Screenshot alt="…" />` in `content/docs` (`email/`, `actual/`, `workers/`). None has a
`src` yet, so the site renders a placeholder (`src/app/docs/_components/MDXComponents.jsx:47`,
`:62`). `https://finopsbricks.com/docs/md/email` line 14: `<Video title="fob-email in 90 seconds" />`.

## Why It Matters

The mirrors exist for agents (`alex/marketing-standards` `discoverability/markdown-mirrors.md`).
A tag in one is noise; once a video or screenshot has a `src`, the agent still can't follow it.

## Workaround

None needed today: with no `src`, there is nothing behind the tag for an agent to miss.

## Proposal

Decide what an agent should get for each, then convert both in `docAsMarkdown` as `<Callout>` is,
with tests in `tests/docs/docs.test.js`. One option: a `<Screenshot>` with a `src` becomes
`![alt](src)` and one without becomes nothing; a `<Video>` with a `src` becomes a link with its
title (plus a transcript when there is one) and one without becomes nothing. Release lib-ui and
bump finopsbricks.com.
