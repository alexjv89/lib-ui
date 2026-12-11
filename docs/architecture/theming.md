# Theming (Light / Dark / System)

lib-ui owns the theme mechanism. Apps wire it in with three edits and never handle the theme
themselves.

## How it works

- Colors are CSS variables (`--background`, `--foreground`, `--card`, …) defined in
  `src/styles/globals.css`, once under `:root` (light) and again under `.dark`.
- `ThemeProvider` wraps [`next-themes`](https://github.com/pacocoursey/next-themes). It toggles the
  `dark` class on `<html>` and sets `color-scheme`, so native scrollbars and inputs follow along.
  An inline script applies the class before first paint, so there is no flash.
- `@custom-variant dark (&:is(.dark *))` makes `dark:` utilities key off that class rather than
  the OS setting.
- Default is **light**. Users opt into `dark` or `system` from the `ThemeMenu`.
- The theme is a preference of the **logged-in app**. Public pages (marketing, landing, docs) don't
  follow it: `appPaths` lists the app's authenticated routes and every other path is forced to light
  (next-themes' `forcedTheme`). See "Wiring an app" for why it's done at the root.

## Persistence

The choice is stored in `localStorage` (key `theme`), **per origin**. Each app remembers its own
setting. This is deliberate: apps may be self-hosted on arbitrary domains, so we don't rely on a
shared parent-domain cookie or a user-preference column in the auth service.

## Wiring an app

1. Root layout: add `suppressHydrationWarning` to `<html>`, because next-themes edits its
   attributes before hydration. Then wrap the body in `ThemeProvider`, outside
   `SnackbarProvider` so toasts follow the theme:

   ```jsx
   import { ThemeProvider } from '@alexjv89/lib-ui/components/ThemeProvider';
   import { APP_ROUTES } from '@/lib/appRoutes'; // the same list the middleware protects

   <html lang="en" suppressHydrationWarning>
     <body>
       <ThemeProvider appPaths={APP_ROUTES}>
         <SnackbarProvider>{children}</SnackbarProvider>
       </ThemeProvider>
     </body>
   </html>
   ```

   Keep the provider at the root and scope it with `appPaths`, rather than putting it in the app's
   layouts only: next-themes never removes the `dark` class when a provider unmounts (leaving the app
   for `/` would stay dark), toasts would fall outside it, and a nested provider is a pass-through.
   With `forcedTheme` the pathname is known during SSR, so public pages are light before first paint.
   Match the list with `isUnderPath` from `@alexjv89/lib-ui/lib/paths` in the middleware too, so the
   logged-in area is defined once.

2. User menu (`NavUser`): place `<ThemeMenu />` inside the `DropdownMenuContent`:

   ```jsx
   import { ThemeMenu } from '@alexjv89/lib-ui/components/ThemeMenu';
   ```

3. `globals.css`: import the lib-ui tokens instead of copying them, so palette changes ship
   with a version bump (see below).

Kill-switch: `<ThemeProvider forcedTheme="light">` pins an app to light without removing the
picker wiring.

## Writing theme-safe components

Use semantic token utilities (`bg-background`, `bg-card`, `text-foreground`,
`text-muted-foreground`, `bg-muted`, `border-border`, `bg-primary`, `text-destructive`, …),
not raw palette classes (`bg-white`, `text-gray-600`, `bg-red-50`) or hex values. Raw colors don't
change with the theme. When a raw color is unavoidable, pair it with a `dark:` variant.

Status and money colours have their own tokens (design-standards decision 0002), named by meaning:
`bg-warning-subtle` with `text-warning-subtle-foreground` and `text-warning` (icon) for something
that needs attention, `bg-info-subtle` for a done or informational item, and `text-amount-in` /
`text-amount-out` for money coming in and going out. Don't use `success`/`warning` for money
direction: a debit isn't a warning. Swatches and measured contrast are in the
"foundations/Status and money colours" story.
