# CLAUDE.md

Guidance for Claude Code when working with this package.

## Overview

`@alexjv89/lib-ui` is Alex's shared UI component library, built on shadcn/ui primitives with Tailwind CSS.
It lives at `~/ec2code/alex/lib-ui` (public, MIT: `github.com/alexjv89/lib-ui`) and is published on npm
(from v0.17.0); apps install it with `npm install @alexjv89/lib-ui`. Until v0.16.1 it was `@fob/lib-ui`,
installed from a git tag: apps still on those pins move to the npm name at their next bump (rename the
imports, `transpilePackages` and the `globals.css` `@import`/`@source` paths).

### Related Repositories

Consumers (each pins a version):

- **FinOpsBricks** (`~/ec2code/finopsbricks/apps/*`, `lib/lib-tally-mirror`): every app.
- **InternalOps** (`~/ec2code/internalops/apps/*`): console, timelog, tne.
- **Assembly Line** (`~/ec2code/assemblyline/apps/*`): assemblyline.sh, orchestrator, control-room.
- **`~/ec2code/alex/design-standards`**: the design language this kit implements.

## Components

### UI Primitives (shadcn/ui based)
- Accordion, Alert, AlertDialog, Avatar, Badge
- Breadcrumb, Button, ButtonGroup, Calendar, Card
- Checkbox, Collapsible, Combobox, Command, Dialog
- DropdownMenu, Input, Label, Popover, Progress
- Select, Separator, Sheet, Sidebar, Skeleton
- Slider, Sonner, Stack, Switch, Table, Tabs
- Textarea, Timeline, Toggle, ToggleGroup, Tooltip, Typography

### Data Table
- DataTable (TanStack React Table wrapper). Columns sort by default (opt out
  with `enableSorting: false`); `initialState.sorting` is the default order.
  `mode="server"` keeps the sort in the URL (`sort_by`/`sort_order`) and
  renders `Pagination` from `total`/`hasMore` + `pageSize`.
- SortableHeader (rendered automatically for string headers)
- DateHeader
- Pagination (`components/Pagination`): URL `page`, keeps other params

### Top bar
- `AppBreadcrumbs`, `AdminHeader`: the sticky breadcrumb bar every signed-in page renders.
- `AppHeaderActionsProvider` (`actions` node): wrap an app's signed-in layout once and both bars
  render `actions` at their right end. Without a provider the bars are unchanged.
- `AppHeaderActionsSlot`: the provider's actions, for an app's own top bar component.
- `AppLauncher` (`consoleUrl`, `currentApp`, `orgId`, `title`): the grid button for that slot.
  Fetches `${consoleUrl}/api/v1/apps` on first open (kept for the session), opens a popover from
  `sm` up and a bottom sheet on phones; tiles open `<url>/orgs/<orgId>` in a new tab.

  ```jsx
  <AppHeaderActionsProvider
    actions={<AppLauncher consoleUrl={process.env.NEXT_PUBLIC_AUTH_SERVICE_URL} currentApp="ledger" orgId={o_id} title="FinOpsBricks apps" />}
  >
    {children}
  </AppHeaderActionsProvider>
  ```

### Pages
- `AppNotEnabled` (`appName`, `orgName`, `consoleUrl`, `orgId`, `isOrgAdmin`): what an app's org layout
  renders instead of the org's pages when the org's admin turned the app off in Console. "<App> isn't
  turned on for <org>", then "Turn it on in Console" for admins or "Ask an org admin…" with "See apps
  in Console" for others (both to `${consoleUrl}/orgs/<orgId>/settings/apps`), and "See this org's
  other apps" (`${consoleUrl}/orgs/<orgId>`). Same tab. Render it under `AppBreadcrumbs` inside the
  app's `MainContainer`, as the stories do.
- `NoAppAccess` (`appName`, `orgName`, `consoleUrl`, `orgId`): what an app's org layout renders when
  the user has no role for the app in that org (Console's `org.my_apps[<slug>]` is missing). "You
  don't have access to <App> in <org>", "Ask an org admin or a <App> admin to give you access.", and
  "See your apps in Console" (`${consoleUrl}/orgs/<orgId>`). Same tab. Check it after
  `AppNotEnabled`: an app that's off says so first.

### Utilities
- `cn()` - Tailwind class merger

### Analytics (`./umami`, `./umami/server`)
- `UmamiAnalytics`, `UmamiIdentify`, `trackEvent`, `trackServerEvent`: self-hosted Umami,
  per `engineering-standards/architecture/analytics/umami-product-analytics.md`.
  Plain-JS parts are tested with `npm run test:unit` (`tests/umami/`).

### Docs (`./docs`, server-only)
- `createDocs(docs_path)` (`getDocBySlug`, `getAllDocs`, `getNavigation`, `getReadingOrder`),
  `docPath`, `docMarkdownPath`, `docAsMarkdown`, `extractHeadings`, `slugify`, `readingOrder`,
  `pagesMissingFromNavigation`, `buildLlmsTxt`, `docsSections`: the docs engine and `/llms.txt`
  builder every app with docs uses through its `src/lib/docs.js`. Tested with `npm run test:unit`
  (`tests/docs/`).

### Auth (`./auth/middleware`, middleware-only)
- `renewSessionCookie(request, response, { auth_url, cookie_prefix, max_age_sec })`: called in each
  app's `src/middleware.js` once it has seen a session cookie. About once a day it asks console's
  `get-session` and copies the renewed `session_token` cookie onto the response, so the cookie
  slides forward while the user uses any app (see `docs/wip/session-cookie-renewal.md`). Tested
  with `npm run test:unit` (`tests/auth/`).

### Hooks
- `useIsMobile()` - Mobile breakpoint hook

## Usage

```jsx
// Import from main entry
import { Button, Dialog, cn } from '@alexjv89/lib-ui';

// Or import specific components
import { Button } from '@alexjv89/lib-ui/primitives/button';
import { cn } from '@alexjv89/lib-ui/lib/utils';
```

## Requirements

- React 18+ or 19+
- Next.js 14+ or 15+
- Tailwind CSS 4+

Consumer apps must have Tailwind configured with shadcn/ui CSS variables.

## Standards

- ES modules throughout (`"type": "module"`)
- Components use JSX extension (`.jsx`)
- Exports via package.json `exports` field

## Releasing

1. Move `[Unreleased]` in `CHANGELOG.md` under the new version, bump `version` in `package.json`.
2. `npm run test:unit`; check the tarball with `npm pack --dry-run` (only `src/` without stories).
3. Commit, tag `vX.Y.Z`, push the commit and the tag.
4. `npm publish` (Alex's npm login; `publishConfig.access` is `public`). A version can't be
   republished, so check step 2 first.

