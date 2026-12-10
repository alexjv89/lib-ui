# Issue: Apps' `/orgs` page: heavy empty state, broken at 375px, stories only in app-template

## Status: OPEN
## Priority: P3: the page works; it looks off on phones and its empty states don't follow the standard
## Bet: finopsbricks
## App: app-template and every template-based app (`src/app/orgs/OrgsPageClient.jsx`)

## Summary

Found by ux-designer while adding the "app off" and "no access" empty states (console
`org-list-per-app.md`, 2026-12-10):
- The three empty states sit in a 50vh dashed card with an 80px icon. design-standards
  `ui-patterns/empty-states` and `components/blankslate` call for an `AlertBox color="info"` where
  the list would be.
- At 375px the org cards are clipped on the right and "Select Organisation" truncates; the page has
  no breadcrumb bar or sidebar trigger (timelog has them).
- `OrgsPageClient.stories.jsx` (6 stories with play functions) exists only in app-template.

## What We Hit

Storybook screenshots at 375 and 1440, 2026-12-10.

## Why It Matters

`/orgs` is the first page of every app.

## Workaround

None needed; the page works.

## Proposal

ux-designer: move the empty states to the standard, fix the 375px layout in app-template, then copy
the component and its stories to the other apps.
