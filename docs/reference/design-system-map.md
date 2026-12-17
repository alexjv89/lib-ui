# Design system knowledge — lib-ui

Designer-facing map of the design system, for the `ux-designer` role. **lib-ui
(`@alexjv89/lib-ui`) is canonical and versioned; this file is a map, not the territory.** When
a value matters, read it live from the paths below rather than trusting a copy here (see
decision [`0001`](../decisions/0001-design-knowledge-anchors-to-lib-ui.md)).

## Behaviour standards live elsewhere

This file covers *what things look like* (tokens, components). *How UI must behave* —
mobile layout, iOS viewport, page headers, tables vs cards, change scope, verification —
is in `~/ec2code/alex/engineering-standards/ui/` (start at `ui/README.md`).

## Stack

- **shadcn/ui primitives + Tailwind CSS v4.** Tokens are CSS custom properties (OKLCH),
  exposed to Tailwind via `@theme inline`. Light + dark themes (`.dark`).
- You express tokens through **Tailwind utility classes** (`bg-primary`,
  `text-muted-foreground`, `border-border`, `rounded-lg`) — **not** raw hex/OKLCH and
  **not** arbitrary values (`bg-[#fff]`, `p-[13px]`). If a utility/token exists, use it.

## Canonical sources (read these at work time)

- **Tokens:** `~/ec2code/alex/lib-ui/src/styles/globals.css` — the authoritative color/radius values.
- **Component catalog + usage:** `~/ec2code/alex/lib-ui/CLAUDE.md`.
- **Live components (all states):** lib-ui's own Storybook, and each consuming app's
  Storybook for app-level compositions.
- **Import surface:** components come from `@alexjv89/lib-ui` (`import { Button, Card } from '@alexjv89/lib-ui'`).

## Token vocabulary

**Semantic color roles** — always used as a `bg-*` / `text-*` pair so contrast holds in both
themes. Never pair a background with a foreground from a different role.

| Role | Use for | Tailwind |
|------|---------|----------|
| `background` / `foreground` | page surface + body text | `bg-background text-foreground` |
| `card` / `card-foreground` | raised surfaces (widgets, panels) | `bg-card text-card-foreground` |
| `popover` / `popover-foreground` | menus, tooltips, dropdowns | `bg-popover …` |
| `primary` / `primary-foreground` | primary actions, emphasis | `bg-primary text-primary-foreground` |
| `secondary` / `secondary-foreground` | secondary actions/surfaces | `bg-secondary …` |
| `muted` / `muted-foreground` | subdued surfaces + **secondary/label text** | `text-muted-foreground` |
| `accent` / `accent-foreground` | hover/active surfaces, subtle highlight | `bg-accent …` |
| `destructive` | errors, destructive actions | `bg-destructive` / `text-destructive` |
| `border` · `input` · `ring` | borders · field borders · focus ring | `border-border`, `ring-ring` |
| `chart-1`…`chart-5` | data-viz series | via chart components |
| `sidebar*` | sidebar surfaces (own token family) | `bg-sidebar …` |

**Radius** — base `--radius: 0.65rem`; scale is `rounded-sm | -md | -lg | -xl` (lg = base).
**Spacing / type** — Tailwind's default scale (`p-4`, `gap-2`, `text-sm`); stay on the scale.

## Reuse map (don't rebuild these)

Primitives available from lib-ui (see its CLAUDE.md for the full list): Button,
Card, Badge, Alert/AlertDialog, Dialog, Sheet, Popover, Tooltip, DropdownMenu, Select,
Combobox, Input, Label, Checkbox, Switch, Tabs, Table + DataTable, Skeleton (loading),
Sonner (toasts), Sidebar, Breadcrumb, Pagination, Typography, Stack, Timeline, Progress.
App-level: PageHeader, AppBreadcrumbs, StatsBarContainer, MultiSelect, DatePicker.
Page frame: AppLayout, MainContainer, and the classes `scrollbar-auto-hide` and `scrollbar-hide`.
Filter panel: FoldFilterContainer, FoldFilterContainerWithState, FilterContainer, FilterField.
How they fit together: [app-shell-components](app-shell-components.md).

If a design needs something not in lib-ui, **flag it** to extend lib-ui — don't one-off it
in the app (guardrail in the `ux-designer` agent).

## Accessibility bar

WCAG AA, as specified in the `ux-audit` skill: contrast ≥ 4.5:1 (3:1 large text), visible
focus ring (the `ring` token), full keyboard operability, correct semantics/labels, hit
targets ≥ 24px. Note `muted-foreground` on `background` is deliberately low-contrast — check
it explicitly for any text that must be readable (e.g. freshness/timestamp stamps).

## Do / don't

- **Do** reuse a lib-ui primitive over hand-rolling; express color/spacing/radius via tokens.
- **Do** verify both light and dark themes when a component supports them.
- **Don't** hardcode colors, use arbitrary Tailwind values, or introduce a new pattern when
  a lib-ui one fits.
- **Don't** copy token values into app code — reference the token.
