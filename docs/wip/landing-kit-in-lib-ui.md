# Landing kit in lib-ui

## Status: NOT STARTED
## Priority: P3: nine copies of the landing kit will drift apart; Alex picks this up later
## Project: landing-pages

The landing kit (hero, sections, frames, code panels, FAQ, landing CSS tokens) is copied into the version folders of nine app repos. This WIP moves it into `@alexjv89/lib-ui`, so that an app imports the kit instead of copying it.

---

## Problem Statement

- The kit was first built for statements.finopsbricks.com and copied into documents.finopsbricks.com on 2026-12-11.
- On 2026-12-18 it was copied again into mail, mdm, tally, vendors, recordings, timelog and tne (`src/landing/<version>/landing-kit/` and `src/landing/live/landing-kit/`).
- Opinion 13 of landing-page-designer: "Judge a shared change once and roll it out as shared code ... never by copying it." Three copies of an earlier kit drifted 50 to 73 lines apart within days.
- Alex, 2026-12-19: "skip 7 for the time being. I will pick that up later."

## Proposed Solution

design-director owns the kit's look. To be decided with Alex: which parts are shared (the generic sections) and which stay per app (each hero's product mock), how the tokens are scoped, and how the frozen versions keep their own copy.

## Implementation Phases

### Phase 1: Decide the shared API ❌
- [ ] List the parts that are the same in all nine copies
- [ ] Decide with Alex and design-director

### Phase 2: Build and move ❌
- [ ] Build the kit in lib-ui and release it
- [ ] Make each app's live page import it (frozen versions keep their copies)

## Related Files

- `~/ec2code/finopsbricks/apps/documents.finopsbricks.com/src/landing/live/landing-kit/`: the source of the copies
