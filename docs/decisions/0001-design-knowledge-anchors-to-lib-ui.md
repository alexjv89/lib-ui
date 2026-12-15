# 0001 — Design knowledge anchors to `@fob/lib-ui`; roles reference it, never fork it

- **Status:** Accepted — 2026-09-21
- **Moved:** from the UX designer's VA (`va-ux-designer` decision `0001`), 2026-12-16, because it settles where this design system's knowledge lives, not a rule of the role (roles decision `0012`). The map it names is now [`docs/reference/design-system-map.md`](../reference/design-system-map.md); the paths below are as they were when it was decided
- **Reversibility:** Two-way door (cheap to reverse) — if a second frontend role appears and
  the shared surface grows, promote the thin knowledge doc into a `handbooks/design-handbook`.
- **Scope:** Where the `ux-designer` role's design-system knowledge lives, and how it stays
  current.
- **Related:** `docs/wip/virtual-employees.md` (Phase 2); `ux-designer/knowledge/design-system.md`

## Decision

`@fob/lib-ui` is the single source of truth for the design system. The `ux-designer` role
**references** it (canonical paths: `lib/lib-ui/src/styles/globals.css` for tokens,
`lib/lib-ui/CLAUDE.md` for the component catalog, lib-ui Storybook for live components) and
carries only a **thin, designer-facing map** at `ux-designer/knowledge/design-system.md`.
No design-system content is duplicated into the role, and **no separate design-handbook repo
is created yet.**

## Why

- **lib-ui already is the source of truth and is versioned (0.5.1) and evolving.** It's
  shadcn/ui + Tailwind v4 with tokens in `globals.css` and a component catalog in its
  CLAUDE.md. Copying tokens/components into a handbook or into the role guarantees drift the
  moment lib-ui ships a new version.
- **A separate `design-handbook` repo is premature.** The WIP rule is: factor a shared
  handbook out only when >1 role needs it. Today only `ux-designer` exists. Creating the
  repo now would be structure without a second consumer.
- **The role still needs a vocabulary.** "Use tokens, not hardcoded values" is empty unless
  the agent knows the token *names*. So the thin map names the semantic roles, radius scale,
  and reuse list — but explicitly points at the canonical files for current *values* and
  tells the agent to read them live. Map, not territory.
- Rejected alternative — **fork the tokens into the role**: fastest to author, but stale by
  the next lib-ui release and would quietly teach the agent wrong values.

## Honest costs

- The thin map can still drift from lib-ui (e.g. a renamed token). Accepted: it names stable
  *roles* and defers *values* to `globals.css`, so drift is low-stakes and caught on read.
- Design knowledge is now split across two repos (role map + lib-ui canonical). Judged
  acceptable: the map is a pointer index, not a second copy.

## Revisit when

- A second frontend role (or app team) needs the same design knowledge → promote the map to
  `handbooks/design-handbook` and have both roles reference it.
- lib-ui stops being the de-facto design authority (e.g. a dedicated design-tokens package
  is extracted) → re-anchor the references there.

## Review

_Left blank — revisit after the ux-designer has run against real components a few times and
we can see whether the thin map was enough or the agent kept needing to open lib-ui itself._
