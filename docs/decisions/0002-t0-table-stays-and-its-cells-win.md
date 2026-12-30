# 0002 — T0 `Table` stays, a cell's own classes win, and its lines follow Joy UI's `borderAxis`. No row clicks, row headers or empty state.

- **Status:** Accepted — 2026-12-30
- **Decider(s):** Fahim
- **Reversibility:** Two-way door for each prop and default (one component, and an app gets a change only when it bumps lib-ui). Dearer to reverse once apps use `borderAxis`: none does yet
- **Scope:** `src/components/Table.jsx` and the parts in `src/primitives/table.jsx`, from v0.19.0. Not `DataTable` (T1, T2)
- **Builds on:** design-standards decision `0011`, which names `Table` as the T0 Static variant

## Decision

**`Table` stays** as the T0 table: a few fixed rows, no sorting, no pages. It is not deprecated.

**A class on a cell wins.** `Table` passes its `size` through React context, and `TableCell` and `TableHead` apply the size classes themselves, before their own `className`.

**One scroll box.** `Table` draws its `<table>` itself. The primitive `Table` keeps its own scroll box, for the tables that use it directly.

**`borderAxis` has Joy UI's seven values:** `none`, `x`, `xBetween`, `y`, `yBetween`, `both`, `bothBetween`. Not set, a table has a frame and lines between rows.

**`hoverRow` is removed.** A row that does something has a link or a button in it.

**Not built:** row headers for `type="sideHeader"`, and an empty state.

## Why

### `Table` is the T0 variant, so its gaps are worth fixing

The strongest opposing case is design-standards' own status page (`content/components/component-status.mdx`, commit `171d463`, Alex, 2026-11-06): `Table` is deprecated, its Joy API "is going", and a small table can use the primitive. That leaves one component fewer and no Joy names. But decision `0011`, ten days later, names `Table` as T0, and apps use it in production. The primitive alone has no sizes, variants or frame, so each app would assemble those again.

### The size belongs on the cell, because a rule on the table beats it

`[&_td]:text-sm` on the table is more specific than `text-xs` on the cell, so in `sm` and `md` a cell's text size and padding were ignored without a warning. Rejected: `text-xs!` at each call site. It fixes one cell, and the next author hits the same problem.

### Two scroll boxes broke the sticky header

A sticky header sticks to the nearest scroll box. That was the primitive's inner box, which has no height limit and never scrolls. `DataTable` has drawn its own `<table>` in one box since the first commit (`5b7f196`). Rejected: switching off the inner box from outside with `[&>div]:overflow-visible`, which is easy to miss and depends on the primitive's markup.

Measured in Chromium, Firefox and WebKit: with this change alone, the 81 layouts compared look the same as before, and the header sticks in 22 of 22 setups with a height limit (0 of 22 before).

### Joy's names, because the prop already existed and did nothing

`borderAxis` was accepted and ignored. Joy's values cover rows, columns and outer edges in one prop. Where `Table` differs from Joy (`@mui/joy` `Table.js`), it is on purpose:

- **The default is the frame and row lines,** not Joy's `xBetween`, which has no frame. Existing tables must not change.
- **The outer edges are on the scroll box,** so they stay in place while the table scrolls.
- **The header has no 2px line.** Ours has the same line as the rows.
- **The column line continues beside a cell with `rowSpan`.** Joy does this in the header only.

### `hoverRow` promised a click that it did not give

Every row already has the hover colour, so the prop only added a hand cursor. No app used it. Rejected: an `onRowClick` with keyboard support, which rebuilds what a link or a button does.

### The two gaps left open are too small to change the component

- **Row headers.** In `type="sideHeader"` the labels are `<td>`, so a screen reader does not announce them as headers. This is a real accessibility gap. A `TableRowHeader` part (`<th scope="row">`) looked the same as today's labels in three browsers, so it is ready to build if needed.
- **Empty state.** Apps show their own message, or cannot have zero rows. The one exception found is the statements balance report (`ViewBalanceReport.jsx:251`), a fix in that page.

## Honest costs

- **Some production tables change when their app takes 0.19.0.** Classes that did nothing start to work. Accepted, from copies of the affected tables: in ledger, `text-xs` cells go from 14px to 12px; in statements, the API key values go from 12px to 14px and the empty balance sheet gets taller (60px to 116px). In tne and mdm the class is removed instead, so those tables stay as they are.
- **A `Table` inside a cell of another `Table` now keeps its own size.** It took the outer one's. Accepted: none of the app tables compared has one.
- **`primitives/table` is now a client module,** because it reads context. Accepted: its parts still work in a server component.
- **A `<td>` or `<th>` written without the parts gets no size.** Judged acceptable: no app has one in this `Table`.
- **A sticky header still needs three things from the author:** a height limit on the container, a background and a z-index. The comment on `containerClassName` says so.
- **`DataTable` still ignores a cell's own classes,** so T0 differs from T1 and T2 until that is decided.
- **`sideHeader` labels are still not row headers.** Accepted for now.

## Revisit when

- An app needs a `sideHeader` table that a screen reader can follow, or an accessibility audit reports one.
- A second app needs the same empty state in a T0 table.
- The same cell-class gap is decided for `DataTable` in a way that does not fit the context used here.
- No app sets `borderAxis` a year from now: then most of its seven values can go.

## Review

## Related

- `docs/wip/t0-table-improvements.md` — the exploration this concludes, and the rollout to the apps
- `CHANGELOG.md`, 0.19.0 — what changed for an app
- design-standards `docs/decisions/0011-tables-come-in-variants-chosen-by-where-the-rows-live.md`
