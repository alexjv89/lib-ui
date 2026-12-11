# Issue: lib-ui's Toaster ignores the forced light theme on public pages

## Status: OPEN
## Priority: P4: no public page shows a toast today, so no user sees it
## Bet: none
## App: lib-ui (`src/primitives/sonner.jsx`)

## Summary

Since 0.17.0, `ThemeProvider` forces light on every path outside `appPaths`. `Toaster` passes
`useTheme().theme` to Sonner, which is the user's stored choice, not the forced one. A toast on a public
page for a user on Dark would be styled dark on a light page.

## What We Hit

Found while verifying the theme scoping in statements (2026-12-11, ux-designer, by reading the code):
`src/primitives/sonner.jsx` line 10 reads `const { theme = "system" } = useTheme()`. next-themes 0.4.6
keeps `theme` (the stored value) separate from `forcedTheme`.

## Why It Matters

The first public page that shows a toast (a contact form, "copied" feedback on a docs page) would show a
dark toast on a light page for every Dark user.

## Workaround

None needed: no public page shows a toast.

## Proposal

In `Toaster`, use `forcedTheme ?? theme` from `useTheme()`, with a story on a public path. Do it when a
public page first needs a toast.
