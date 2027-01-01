# T0 `Table` improvements

## Status: COMPLETE
## Priority: P3: cosmetic today; cell classes are silently ignored in 4 apps
## Project: platform

Fixes for the gaps found while verifying every prop of the T0 `Table` ([[standard-tables-rollout]]) in a browser. Fahim decides each gap in turn; nothing is implemented until he says so.

---

## Problem Statement

1. A cell's own text size and padding classes are ignored in `size="sm"` and `"md"`: the table's `[&_td]:…` rules are more specific than a class on the cell.
2. A sticky header doesn't stick: the header attaches to the inner of two nested scroll boxes, which has no height limit.
3. `hoverRow` only adds a pointer cursor; rows are not clickable or focusable. No app uses it.
4. `type="sideHeader"` is visual only: the labels are not row headers for screen readers.
5. No empty state.
6. `borderAxis` is accepted and ignored. No app uses it.

## Proposed Solution

### Gap 1: decided 2026-12-30 (Fahim)

`Table` shares its size through React context; `TableCell` and `TableHead` apply the size classes themselves, so the cell's own class wins in `cn()`. `primitives/table.jsx` needs `'use client'`. Rejected: `text-xs!` at each call site (the next person hits the same problem).

Accepted effect on production, measured on mimics of the 8 affected tables:

| App | Table | Change |
|---|---|---|
| ledger | transaction detail, account, trial balance | `text-xs` cells 14px → 12px |
| ledger | expanded transaction | none: it sits inside a `DataTable`, whose own `[&_td]` rules still win (same gap in T1/T2, to discuss there) |
| statements | new API key | values 12px → 14px |
| statements | balance sheet with no accounts | `py-8` works: roomy empty message |
| mdm | record history | none visible, with the edit below |
| tne | claim expenses | none, with the edit below |

App edits that go with it:
- tne `claims/[id]/ViewClaim.jsx:303`: remove `py-0` from the ✕ cell. It does nothing today, and would let short rows shrink once it works.
- mdm `mdm/[slug]/[record_id]/RecordDetail.jsx:166-167`: remove `text-sm` from the From and To cells, so they keep the size of the other columns.

### Gap 2: decided 2026-12-30 (Fahim): option A, one scroll box

`Table` draws its `<table>` itself, so only the outer box scrolls. The primitive keeps its own box for the tables that use it directly. The comment on `containerClassName` must say what a sticky header needs: a height limit, a background and a z-index.

Tested in Chromium, Firefox and WebKit: 81 layouts unchanged, and the header sticks in 22 of 22 setups (0 of 22 today). Two things it does not do: stick to the page when the table has no height limit, or draw the header's background and bottom line.

`DataTable` has drawn its own `<table>` in one scroll box since the first commit (`5b7f196`), so T0 follows the same pattern. Rejected: keeping `ShadcnTable` and switching off its scrolling with `[&>div]:overflow-visible` (hard to notice).

### Gap 3: decided 2026-12-30 (Fahim): remove `hoverRow`

No app uses it, and every row already has the same hover colour. A row that needs an action gets a real link or button inside it. Rejected: an `onRowClick` with keyboard support (rebuilds what links and buttons do), and documenting it as a cursor only.

Not taken up: the statements balance sheet (`ViewBalanceSheet.jsx:355`, `:375`) collapses rows by mouse only. Put the arrow and name in a `<button aria-expanded>`; the whole row stays clickable.

### Gap 4: skipped 2026-12-30 (Fahim)

The problem is too small to change the component's structure now. If it comes back: a `TableRowHeader` part (`<th scope="row">`) looked identical to today's label cells in three browsers.

### Gap 5: skipped 2026-12-30 (Fahim)

Apps already show their own message or can't have zero rows. The one exception found is the statements balance report (`ViewBalanceReport.jsx:251`), a small fix in that page if anyone needs it.

### Decided 2026-12-30 (Fahim): T0 `Table` stays

design-standards `content/components/component-status.mdx:116` still marks it as deprecated and says `borderAxis` "is going"; decision 0011 names it as T0. That row must be corrected with this work.

### Gap 6: decided 2026-12-30 (Fahim): build `borderAxis`, copied from Joy UI

Joy's seven values (`@mui/joy` `Table.js`): `none`, `x`, `xBetween`, `y`, `yBetween`, `both`, `bothBetween`. `x` is lines between rows, `y` between columns; without `Between` the outer edges on that axis too.

- Not set (or an unknown value): today's look, the frame plus row lines. Joy's own default is `xBetween`, which has no frame, so it can't be ours.
- The outer edges are drawn on the scroll box, so they stay in place while scrolling and keep the rounded corners.
- `both` is what switchless looked like (`bothBetween` inside an outlined Sheet).
- Not copied: the 2px header underline.
- Beyond Joy: the column line continues next to a cell with `rowSpan`.

Prototype checked in Chromium, Firefox and WebKit, light and dark: all values, merged cells, a nested table, a sticky header, right-to-left.

## Implementation Phases

### Phase 1: decide each gap ✅
- [x] Gap 1
- [x] Gap 2
- [x] Gap 3
- [x] Gap 4 (skipped)
- [x] Gap 5 (skipped)
- [x] Gap 6

### Phase 2: lib-ui ✅
- [x] Gap 1: size through context, with a permanent regression story
- [x] Gap 2: one scroll box, corrected `containerClassName` comment, regression story for a sticky header
- [x] Gap 3: remove `hoverRow` and its story
- [x] Gap 6: `borderAxis`, with a story for every value and for merged cells
- [x] Fahim reviewed the change
- [x] Release 0.19.0 (`docs/guides/release.md`)
- [x] Remove the temporary files

### Phase 3: apps ✅ (2027-01-01)
- [x] ledger, statements, mdm and tne: deployed, compared before and after. tne: `py-0` removed; mdm: `text-sm` removed from From and To
- [x] design-standards: `Table` is ready in component-status, and the DataTable page has a section on the static table and `borderAxis`
- [x] app-template
- [x] 14 repos with no visible change, deployed: documents, mail, snapshots, tally, txn, vendors, console, finopsbricks.com and internalops.ai; InternalOps console, recordings and timelog; assemblyline.sh and its orchestrator
- [x] 4 repos that do not deploy on a push: lib-tally-mirror, control-room, fob-watch and tally-sync. control-room and fob-watch users get it with their next release

Not updated: assistant, billing, chat and orchestrator.finopsbricks.com. They were sunset on 2026-12-16 and their repos are archived.

Left for the DataTable review: `DataTable` still ignores a cell's own text size and padding (Gap 1).

## Related Files

- `src/components/Table.jsx` - the T0 wrapper
- `src/primitives/table.jsx` - the parts
- `docs/decisions/0002-t0-table-stays-and-its-cells-win.md` - the settled decisions
