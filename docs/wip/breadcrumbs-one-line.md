# Breadcrumbs Stay on One Line

## Status: COMPLETE
## Priority: P3: cosmetic, at 640–880px only; the page header still names the page and every link works
## Bet: finopsbricks

Keep `AppBreadcrumbs`' trail on one line at every width from `sm` (640px) up. Long middle
items shorten with an ellipsis; the current page stays whole. Today the trail wraps to a second
line inside the 48px bar, and the top line is clipped.

---

## Problem Statement

Solves the issue `apps/tally-sync/docs/issues/lib-ui-breadcrumbs-wrap-long-names.md` (seen
2026-11, tally-sync balance sheet at 744px: "Companies › CITARA PLEX… › Reports › Balance sheet"
runs to two lines, and the first is cut off by the top of the window).

Since 0.13.0 it happens sooner. The top bar now carries the app launcher (and later the
assistant button) on the right, which leaves the trail less room. The ux-designer saw the wrap at
640 and 744 while building the launcher (`docs/wip/app-launcher.md`).

Cause, in `src/components/AppBreadcrumbs.jsx`:
- The header is `h-12` with `items-center`, so a taller trail overflows it above and below.
- `BreadcrumbList` wraps (`flex-wrap` in `src/primitives/breadcrumb.jsx`), and no item
  truncates.

Below 640px it's fine: the bar shows one link back to the parent.

## Proposed Solution (→ `ux-designer`)

- The trail stays on one line: `flex-nowrap` and `min-w-0` from the header down to the list.
- Middle items truncate (`truncate` with a `max-w`), with the full text in `title`. The current
  page and the first item keep their full text unless even that doesn't fit.
- The actions slot (`ml-auto shrink-0`) keeps its size; the trail gives way.
- Don't collapse middle items into a "…" menu yet: nobody has asked for it (see
  `principles/solve-problems-you-have-seen.md`).

## Implementation Phases

### Phase 1: Fix in lib-ui ✅
- [x] Before screenshots at 640, 744, 880 and 1024, with and without the launcher, using a long
      middle item (the Citara name)
- [x] Change `AppBreadcrumbs` (and `AdminHeader`, which has the same bar)
- [x] Regression stories: a long middle item at 744 and 1024, with the actions slot filled
- [x] After screenshots; light and dark
- [x] Release (patch), CHANGELOG

Built as a one-row grid (`grid-flow-col auto-cols-[minmax(0,max-content)]`) rather than a
`max-w` per item: grid shares the room out equally, so short items ("Reports") stay whole and only
the longest is cut, and nothing is cut when the trail fits. Below `sm` nothing changes.

### Phase 2: Take it up in apps ✅
- [x] tally-sync (where it was seen), then the apps as they bump lib-ui for the launcher
- [x] Set the tally-sync issue to `RESOLVED`, remove it from its README index, delete it

tally-sync pins `#v0.13.1` (checked with the package installed locally). Pushing the tag, its
lockfile and deploy are Alex's; the other apps take it up when they bump lib-ui for the launcher.

## Related Files

- `src/components/AppBreadcrumbs.jsx`, `src/components/AdminHeader.jsx`
- `src/primitives/breadcrumb.jsx`: `BreadcrumbList`'s `flex-wrap`
- `src/components/AppHeaderActions.jsx`: the right-hand slot that takes the room
- design-standards `content/components/breadcrumbs.mdx`
