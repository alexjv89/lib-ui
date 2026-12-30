# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

### Changed

### Fixed

### Removed

## [0.19.0] - 2026-12-30

### Added
- **`Table` has a working `borderAxis`,** with the seven values of Joy UI: `x` draws the lines between rows, `y`
  between columns, `both` a grid, and each also draws the outer edges on its axis; `xBetween`, `yBetween` and
  `bothBetween` draw only the lines between cells; `none` draws none. Without it a table looks as before: a frame,
  and lines between rows. The prop existed and did nothing.

### Changed
- **A class on a `TableCell` or `TableHead` replaces the size of its `Table`.** In `size="sm"` and `"md"`, a text
  size or padding on a cell had no effect. **Look at the cells of a `Table` that have one** (`text-xs`, `py-0`):
  they now get it. The cells of a `DataTable` do not change. A `<td>` or `<th>` written without these parts no
  longer gets the size of the table.
- **A `Table` inside a cell of another `Table` keeps its own size.** It took the size of the outer one.
- `primitives/table` is a client module (`"use client"`). Its parts still work in a server component.

### Fixed
- **A sticky `TableHeader` stays in view in a `Table` with a height limit.** `Table` had two scroll boxes, and the
  header stuck to the inner one, which never scrolls. The header needs `sticky top-0 z-10 bg-background`, and
  `containerClassName` a height limit.

### Removed
- **`Table` has no `hoverRow` any more.** It only added a hand cursor: every row has the hover colour. Put a link or
  a button in a row that does something.
- **`MainContainer` no longer has `min-h-0`.** It is a scroll container (`overflow-y-auto`), so it can already be
  shorter than its content. Pages look the same. A page that passes `overflow-visible` or `overflow-clip` from `sm`
  up must add `min-h-0` itself.

## [0.18.3] - 2026-12-26

### Removed
- **`MainContainer` no longer depends on `tailwind-merge`.** The backward-compatibility layer that merged margin classes
  over padding is removed — no app passes margin classes. Padding is now `py-2 px-3` shorthand.

## [0.18.2] - 2026-12-17

### Fixed
- **The types of `FoldFilterContainer` are correct.** An app that type-checks lib-ui's files got TS2352 with 0.18.1.
  The behaviour does not change.

## [0.18.1] - 2026-12-17

### Fixed
- **`FilterTrigger`'s `onClick` type takes the click event.** An app that type-checks lib-ui's files got TS2322
  from `FoldFilterContainer`. Only the type changes.
- **A page no longer scrolls as a whole because of hidden text.** `MainContainer`, the two columns and the
  phone dialog of `FoldFilterContainer`, `StatsBarContainer` and the old `Table` are now `relative`, so
  `sr-only` text and the hidden inputs of a `Select` scroll with their own box. An `absolute` element of an
  app in one of these boxes is now placed from that box, and not from the shell.
- **The focus is kept after a click on Apply filter.** Newer Chrome sends a blur event when the button becomes
  disabled, and `FoldFilterContainer` took it as the user leaving the panel.
- **The folded filter rail fits in a low window.** `FilterTrigger` with `variant="collapsed"` has no minimum
  height of 400px any more.

## [0.18.0] - 2026-12-17

### Added
- **The page frame: `MainContainer`.** The content area under `AppBreadcrumbs`, which each app had as
  its own copy. It takes the height that is left in the window and scrolls. Its space is padding and
  not margin (`m-3 my-2` in the copies): the same 12px and 8px, but a scroll box no longer cuts the
  focus ring of a control at its edge. A margin class from an app replaces the padding on that side.
- **The filter panel: `FoldFilterContainer`, `FoldFilterContainerWithState`, `FilterContainer` and
  `FilterField`.** Compared with the apps' copies: the phone dialog shows the form without a second
  box, its title does not contain the Done button, and the focus goes back to the filter button when
  it closes; the folded rail does not cut the applied count; `half` fields share a row from `sm`
  (was `md`); `FilterField` has `htmlFor`. The panel still folds by itself after the user applies new
  filters, but this does not change the saved choice (`onToggleCollapse` is only for the user's
  clicks), a focus in the panel goes to the button that unfolds it, and a page that opens with filters
  in the URL keeps the panel open. After a click on the fold button, the focus stays on that button.
- **The classes `scrollbar-auto-hide` and `scrollbar-hide`** in `styles/globals.css`, for light and
  dark mode. `DataTable` and `StatsBarContainer` already used them, but each app had to define them.

### Changed
- **`AppLayout` locks the window from `sm` (640px) up.** The shell is as tall as the window, the
  document does not scroll, and the panes do, so a table can fill the page with its header and pager
  in view. Below `sm` the document scrolls, and the breadcrumb bar now sticks to the window. A page
  without `MainContainer` scrolls in the shell. An app with its own lock does not change. Check code
  that uses the window's scroll (`window.scrollTo`, a scroll listener): from `sm` the pane scrolls.
- **`FilterTrigger` on a phone keeps the primary colour when filters are applied.** It was a fixed
  blue, also in dark mode. The count on the button shows that filters are applied.

### Fixed
- **`DataTable mode="server"` starts a new page at its first row.** The table's scroll box kept its
  position, so after Next or a sort the new rows opened at the end. A refresh of the same page keeps
  the position. Client tables do not change.
- **`FilterTrigger` has an accessible name in each variant**, such as "Show filters, 2 applied", and
  `aria-expanded`. Screen readers said only "button" or the count. A test that finds the button by the
  count as its name must use the new name.
- **The tab names of `CustomTab` scroll in their own row when they do not fit.** The row was as wide as
  its names, so the page moved sideways or the last tabs were cut. The row also keeps the open tab in
  view, for example when a link opens the last tab.

### Moving from an app's own copies
1. Import `MainContainer` and the filter components from `@alexjv89/lib-ui`, and delete
   `src/components/layout/MainContainer.jsx` and `src/components/Filters/F*.jsx`.
2. If the app's filter components have other props: `filter_keys` becomes `filterKeys`. A list of
   keys inside the component becomes `filterKeys` on each page. Delete `scroll_content={false}`: a
   table in a column with `h-full` and `flex-1 min-h-0` fills it without that prop. An app that
   saved the open form in a cookie does that in `onExpandedChange`.
3. `FoldFilterContainerWithState` writes the cookie `sidebar_collapsed` as `true` or `false`, with
   `path=/`. Check that the app's server code reads that name.
4. Delete the scrollbar classes from the app's `globals.css`.
5. Delete the app's own lock: `html` and `body` with `overflow: hidden` and a height, and the
   `h-screen` or `sm:h-dvh sm:overflow-hidden` box in the root layout. This step can wait. An app
   that locks the window on phones too gets document scroll there only after this step.

## [0.17.3] - 2026-12-16

### Removed
- **`renewSessionCookie` no longer deletes a stale session cookie itself.** 0.17.2 deleted it on
  the host and parent domains taken from `request.url`, which behind nginx is
  `http://localhost:<port>`, so on production it deleted the wrong cookies. Console already
  deletes a stale cookie at its login, on the domain it set it on (`COOKIE_DOMAIN`), and every
  app sends a signed-out user there. When Console finds no session (`null` or a 401), the
  function now only sets no `session_renewed` marker, so the next request asks again. A valid
  session works as before. No change for callers.

## [0.17.2] - 2026-12-16

### Fixed
- **`renewSessionCookie` deletes a stale session cookie instead of keeping it for a day.** When
  Console's `get-session` found no session for the cookie (a rotated `BETTER_AUTH_SECRET`, a
  revoked or expired session), it answers 200 with `null`, and the function still set the
  `session_renewed` marker, so the stale cookie stayed and the apps kept sending the user round
  between their page and Console's login. Now, on `null` or a 401, it sends deletions of
  `<prefix>.session_token` and `<prefix>.session_data` (and their `__Secure-` names over https)
  on the request's host and on each parent domain, so the copy Console set on the shared domain
  (`.finopsbricks.com`, `.internalops.ai`) goes, and sets no marker. A valid session works as
  before. A 5xx, a timeout or a network error still changes nothing: only a definite answer
  from Console signs the user out. No change for callers.

## [0.17.1] - 2026-12-15

### Fixed
- **A Select in a Dialog no longer leaves the dialog hidden after it closes.** From Radix Select
  2.3.0 the Select's content stays mounted while its exit animation plays, and while it is
  mounted the Select keeps the rest of the page `aria-hidden` and ignoring the pointer. So for
  the length of the animation after a pick or Escape, the dialog around it was hidden from
  screen readers and Testing Library (`Unable to find an accessible element with the role
  "button"`) and swallowed clicks. A fresh install resolves Select 2.4.x, so apps that moved to
  0.17.0 had it. `SelectContent` has no exit animation now: it closes at once, as it did on
  Select before 2.3.0. Regression story: `components/ui/dialog` `AfterPickingFromASelect`.

## [0.17.0] - 2026-12-11

### Changed
- **Renamed to `@alexjv89/lib-ui` and published on npm.** Install with `npm install @alexjv89/lib-ui`
  in place of `github:alexjv89/lib-ui#vX.Y.Z`. To move an app: replace `@fob/lib-ui` with
  `@alexjv89/lib-ui` in every import, in `next.config` `transpilePackages`, and in `globals.css`
  (`@import "@alexjv89/lib-ui/styles/globals.css"` and the `@source` path under `node_modules`).
  The published package holds `src/` without stories.

### Added
- `ThemeProvider` `appPaths`: the routes that follow the user's theme (the app's authenticated
  routes). Every other path (marketing, landing, docs) renders light, so the user's Dark choice no
  longer turns public pages dark. Without `appPaths` every path follows the theme, as before.
  Adopt it: `<ThemeProvider appPaths={APP_ROUTES}>`, where `APP_ROUTES` is the list the app's
  middleware protects.
- `@alexjv89/lib-ui/lib/paths`: `isUnderPath(pathname, prefixes)`, the whole-segment prefix match
  `ThemeProvider` uses, for app middleware to share.
- `LICENSE` (MIT).

## [0.16.1] - 2026-12-11

### Changed
- The repo moved from `finopsbricks/lib-ui` to `alexjv89/lib-ui`. Install with
  `npm install github:alexjv89/lib-ui#v0.16.1`. The package name stays `@fob/lib-ui`, so imports
  don't change. GitHub redirects the old URL, so existing specs and lockfiles still install.
- `package.json` `description`, `author` and `repository` no longer say Fobrix or FinOpsBricks.

### Removed
- The package's dependency on itself (`"@fob/lib-ui": "github:finopsbricks/lib-ui"`), which put an old
  copy of lib-ui and its Amplitude packages in this repo's own lockfile.

## [0.16.0] - 2026-12-11

### Added
- `@fob/lib-ui/auth/middleware`: `renewSessionCookie(request, response, { auth_url, cookie_prefix,
  max_age_sec })`. Each app calls it in its middleware so the shared session cookie renews while the
  user uses the apps. Today it renews only at console, so users are signed out 14 days after
  signing in. Calls console at most once a day per browser per app (marker cookie
  `<prefix>.session_renewed`), times out after 2 s, and never throws.

## [0.15.0] - 2026-12-10

### Added
- `NoAppAccess` (`appName`, `orgName`, `consoleUrl`, `orgId`): the page an app shows for an org
  where the user holds no role for the app. "You don't have access to <App> in <Org>", "Ask an org
  admin or a <App> admin to give you access.", and "See your apps in Console" to
  `${consoleUrl}/orgs/<orgId>`. Stories for a member, long names and a 375 phone.

## [0.14.0] - 2026-12-10

### Added
- `AppNotEnabled`: the page an app shows for an org whose admin turned the app off in Console.
  It says the app isn't turned on for the org and who can turn it on, links to the org's apps
  settings in Console ("Turn it on in Console" for org admins, "See apps in Console" for others)
  and to the org's other apps. Stories for admin, member, a long org name and a 375 phone.

### Changed
- `AppLauncher` with `orgId` lists that org's apps: it reads `${consoleUrl}/api/v1/orgs/<orgId>/apps`
  with the user's session (credentials sent) and leaves out apps the org's admin switched off in
  Console. Without `orgId` it reads the public `/api/v1/apps` as before. Needs a Console that
  serves the org endpoint (console.finopsbricks.com from this release; console.internalops.ai not yet).

## [0.13.2] - 2026-12-09

### Added
- `AppHeaderActionsSlot` is exported, for an app whose top bar is its own component rather than
  `AppBreadcrumbs` or `AdminHeader` (statements): it renders the provider's actions.

## [0.13.1] - 2026-12-09

### Fixed
- `AppBreadcrumbs` and `AdminHeader`: the trail stays on one line from `sm` (640px) up. A long
  item (e.g. a company name that carries its periods) wrapped the trail onto a second line inside
  the 48px bar, and the top line was cut off; the launcher in the actions slot left it even less
  room. The trail is now a one-row grid whose items get equal shares of the room: short
  items stay whole and the longest one is cut short with an ellipsis, its full text in `title`.
  The current page stays whole unless even an equal share is too small for it. The actions slot
  keeps its size. Phones are unchanged. Stories at 744 and 1024 with the launcher in the bar
  check the trail is one line and the current page is whole.

## [0.13.0] - 2026-12-09

### Added
- `AppHeaderActionsProvider`: puts an `actions` node at the right end of the top bar. An app
  wraps its signed-in layout once, and every `AppBreadcrumbs` and `AdminHeader` inside it renders
  the actions after the breadcrumbs, so no page changes. Without a provider the bars render as
  before.
- `AppLauncher` (`consoleUrl`, `currentApp`, `orgId`, `title`): a 36px grid button that opens
  the apps on this domain, as served by `${consoleUrl}/api/v1/apps` (fetched without credentials
  on first open, kept in memory for the session). Apps without a status form a 3-column grid,
  "beta" apps sit under Experimental, and "soon" apps are hidden. The current app is marked
  (`aria-current`). Tiles open `<url>/orgs/<orgId>` (or `<url>/orgs`) in a new tab; the footer
  links to Console. A popover from `sm` (640px) up, a bottom sheet on phones. Loading and error
  states keep the Console link. Stories cover closed, open, Internal Ops, loading, error, phone,
  639 and 640.

## [0.12.3] - 2026-12-06

### Fixed
- `DataTable`: the last column's resize handle stays inside its header cell. Its hit area
  straddled the column's right border like every other handle, so it stuck 4 px out of the
  table's scroll box: a table whose columns fit got a 4 px sideways scroll and a grey
  scrollbar along its bottom edge at every width. The other columns' handles still straddle
  the border between two columns. Stories in `data-table-overflow.stories.js` check no
  overflow at 1440, 1280, 1024 and 744, that a too-wide table still scrolls, and that the
  last column still resizes.

## [0.12.2] - 2026-12-02

### Fixed
- `umamiBeforeSend` collapses a Tally GUID (a UUID plus `-<8 hex>`, the master id) to one
  `[id]`. Before, tally.finopsbricks.com's `/orgs/<o_id>/vouchers/<guid>` and the other detail
  pages would have sent `/[id]-00001f3c`, a per-record suffix.

## [0.12.1] - 2026-12-01

### Changed
- `docAsMarkdown` turns each `<Callout title="…">` into a blockquote led by its title, as
  mdm.finopsbricks.com's mirror route did, so every app's mirrors are plain Markdown.

## [0.12.0] - 2026-12-01

`@fob/lib-ui/docs` takes the best of the assemblyline.sh docs engine, so every app can run
on this one.

### Added
- `docPath(slug)` and `docMarkdownPath(slug)`: one place that turns a slug into its page and
  mirror URL. A trailing `index` is dropped, so a section home has one URL.
- `readingOrder(navigation)` and `getReadingOrder()` from `createDocs`: the sidebar pages in
  order, for previous/next links.
- `docAsMarkdown(doc)`: a mirror body that always starts with `# <title>`.
- `pagesMissingFromNavigation(navigation, docs)`: for an app test that keeps `_meta.json`
  complete.
- `slugify(text)`: the anchor id for a heading; `extractHeadings` uses it and ignores backticks.
- `.md` pages are read as well as `.mdx`.

### Changed
- `docsSections` links a section home at its folder (`/docs/md/api/tags`, was
  `/docs/md/api/tags/index` when `_meta.json` named the index). Both URLs serve the page.

### Fixed
- `getDocBySlug` finds nothing for a slug that resolves outside the docs folder (`..`).

## [0.11.0] - 2026-12-01

The docs engine and the `/llms.txt` builder, until now copied into every app's
`src/lib/docs.js` and `src/lib/llms.js`, move here so a fix reaches every app as a bump.

### Added
- **`@fob/lib-ui/docs`** (server-only: it reads the file system):
  - `createDocs(docs_path)` returns `getDocBySlug`, `getAllDocs` and `getNavigation` over one
    folder of `.mdx` pages. The folder is an argument; apps bind it once in `src/lib/docs.js`
    to `path.join(process.cwd(), 'content/docs')`.
  - `getDocBySlug` serves a section home (`api/index.mdx`) at `['api']`, the slug `getAllDocs`
    lists it at, as well as at `['api', 'index']`.
  - `extractHeadings(content)` for the table of contents.
  - `buildLlmsTxt(site, sections, related)` and `docsSections(site_url, navigation, docs)`
    for `/llms.txt` and `/docs/md/sitemap`; `docsSections` takes the navigation and docs as
    arguments instead of reading them.
  - Types `LlmsSite`, `LlmsLink`, `LlmsSection`.
- `gray-matter` dependency.

## [0.10.1] - 2026-11-26

### Fixed
- `umamiBeforeSend` strips nanoid ids under any path segment: a whole segment of 12–24
  `[A-Za-z0-9_-]` with a digit and a letter becomes `[id]` (lowercase kebab slugs such as
  `v2-api-reference` stay). Before, mail's `/mail/thread/<id>`, documents' `/documents/<id>` and
  similar sent the raw id. No static route in any app matches the rule.

## [0.10.0] - 2026-11-26

Product analytics move from Amplitude to the self-hosted Umami
(`umami.finopsbricks.com`). Standard:
`engineering-standards/architecture/analytics/umami-product-analytics.md`.

### Added
- **`@fob/lib-ui/umami`**:
  - `<UmamiAnalytics />` for the root layout. It loads the tracker (`script.js`), the
    recorder (`recorder.js`, replays and heatmaps) and a `data-before-send` handler that
    strips ids from every URL (`/orgs/<id>`, statements' id segments, UUIDs, numeric
    segments → `[id]`). It also sends `button_click {label}`, `link_click {href}`,
    `file_download {href}` and `form_submit {form}` for clicks and submits, never page
    text or field values. It skips `/admin` and `/staff`, and renders nothing unless
    `NEXT_PUBLIC_UMAMI_HOST_URL` and `NEXT_PUBLIC_UMAMI_WEBSITE_ID` are set.
  - `<UmamiIdentify userId orgId />`: identifies the session with opaque ids only.
  - `trackEvent(name, data)`, `identifyUser(user_id, session_data)`, `umamiBeforeSend`.
- **`@fob/lib-ui/umami/server`**: `trackServerEvent(name, { user_id, org_id, url, data })` posts
  to Umami's `/api/send` with the user id as the distinct id. It never throws.
- `npm run test:unit` (Node's test runner) for the module, run in CI. Story `Umami/Autocapture`.

### Removed
- **`@fob/lib-ui/amplitude`** (`AmplitudeProvider`, `useAmplitude`, `AmplitudeUserIdentifier`)
  and the `@amplitude/*` dependencies.

### What apps must do
- `src/app/layout.jsx`: drop `AmplitudeProvider` (keep its children) and render
  `<UmamiAnalytics />` from `@fob/lib-ui/umami` inside `<body>`.
- Signed-in layout (usually `AppSidebar.jsx`): replace `<AmplitudeUserIdentifier user={user} />`
  with `<UmamiIdentify userId={user.id} orgId={params?.o_id} />`.
- Add `data-umami-label` to buttons whose text is data (org switcher → `org_switcher`, user menu →
  `user_menu`, row buttons showing a name).
- Server events: replace Amplitude's node SDK with `trackServerEvent` after the `EventLogs` write.
- Remove the `@amplitude/*` packages and `AMPLITUDE_API_KEY`. Set `NEXT_PUBLIC_UMAMI_HOST_URL` and
  `NEXT_PUBLIC_UMAMI_WEBSITE_ID` in the env store before the deploy (they are build-time).
- An app whose ids are neither UUIDs nor numbers needs its id segment added to `umamiBeforeSend`.

## [0.9.3] - 2026-11-23

### Fixed
- `SettingsNavigation` in dark mode: the panel was `bg-white` with Tailwind greys and a
  `blue-500` bar, so it stayed a white panel on the dark page. It now uses tokens: panel
  `bg-card` with `border`, items `text-muted-foreground`, hover and the current page
  `bg-accent text-accent-foreground` (the sidebar's current-item colours), the bar
  `border-primary`. Light mode looks the same, with item text slightly lighter
  (`muted-foreground` instead of gray-600).

### Added
- Stories `SettingsContainer/OnDesktopInDark` and `OnPhoneInDark`.

## [0.9.2] - 2026-11-19

### Added
- `CustomTab` `keepMounted`: every panel renders once and inactive panels are hidden, so their DOM and state (a loaded file preview, typed input) survive tab switches. Off by default.

### Fixed
- `CustomTab`: going Back to a URL without the tab parameter selects the first tab; before, the previous tab stayed selected.

## [0.9.1] - 2026-11-16

### Fixed

- `DataTable`: column `meta` is typed for `isNumeric`/`headerClassName`, so apps that typecheck `node_modules` (statements) pass `tsc` again.

## [0.9.0] - 2026-11-16

Standard tables, phase 1 (`docs/wip/standard-tables-rollout.md`): sort and
server paging are built once in `DataTable` and `Pagination`.

### Added
- **Columns sort by default.** Every `DataTable` column with an accessor is
  sortable unless it sets `enableSorting: false`; a column with a string
  `header` renders `SortableHeader` by itself (right-aligned when its
  `meta.isNumeric` is set or its `meta.headerClassName` has `text-right`). A
  column whose accessor returns an object needs a scalar accessor or a
  `sortingFn`, or `enableSorting: false`.
- **`DataTable mode="server"`** for a list paged on the server (T2): the sort
  is the URL's `sort_by` (a column id) and `sort_order` (`ASC` | `DESC`), a
  header click pushes them and drops `page`, rows aren't re-sorted or sliced
  in the browser, and `Pagination` renders below from `total` (or `hasMore`)
  and `pageSize`. A `sort_by` that isn't a sortable column is ignored. The
  server orders by its own whitelist of the same ids.
- `aria-sort` on every sortable `<th>` (`ascending`, `descending`, `none`).
- `Pagination` takes `total` + `pageSize` ("Page x of y · N rows") or
  `hasMore` ("Page x", for queries that can't count), and `page`. It is a
  `<nav aria-label="Pagination">`, the status carries `aria-current="page"`,
  and its links keep every other search param.
- `SortableHeader` is exported from the barrel.
- Storybook: a `desktop` (1440) viewport option; stories
  `primitives/data-table/Sorting and server mode`, the new `Pagination`
  stories, and `SortableHeader/WhenClickingSortedColumnAThirdTime`.

### Changed
- **Sort click cycle is asc → desc → the default order** (was asc → desc →
  asc). The default is `initialState.sorting`, or the rows' own order. This
  applies to explicit `SortableHeader`s too; with controlled `state.sorting`
  the third click hands your `onSortingChange` an empty sort.
- `Pagination` layout: the status on the left, Previous and Next on the
  right (was Previous · status · Next). The `{ pageCount, currentPage }` props
  still work. At the ends the control is a greyed `aria-disabled` span, not a
  disabled button, and the links use `buttonVariants` instead of
  `Button asChild`. Previous to page 1 drops `page` from the URL.

### Fixed
- `DateHeader` is exported from the barrel (`export *` skipped its default
  export, so `import { DateHeader } from '@fob/lib-ui'` was undefined).
- `initialState.sorting` is honoured: a table opens sorted, with the arrow on
  its column (it was ignored; `design-gaps/data-table-default-sort.md`).
- `Pagination` with `pageCount` 0 left Next enabled; Next is now disabled
  whenever there is no next page.

### Removed
- `DataTable`'s unused `searchKey` and `searchPlaceholder` props.
- The barrel's `export *` of `primitives/table`, which also exported a `Table`
  that the `components/Table` export silently shadowed. The primitive's other
  parts are exported by name; `Table` from `@fob/lib-ui` is unchanged
  (`components/Table`). Import the primitive from
  `@fob/lib-ui/primitives/table`.

**What apps must do when upgrading:** nothing for existing tables to keep
working. String headers that looked sortable now sort: check any column
whose accessor returns an object (give it a scalar accessor, a `sortingFn`
or `enableSorting: false`). For server-paged lists, see `mode="server"`.

## [0.8.3] - 2026-11-10

### Fixed
- `Table` in dark mode: the table was `bg-white` and `type="sideHeader"` painted
  the header column `bg-gray-50`, so the token text on them disappeared (the
  statements account Settings tab). The table and the `outlined` variant use
  `bg-card`, the side-header column is `bg-muted` in dark, and the `soft` tint
  is transparent in dark (as `DataTable` in 0.6.2). Light mode unchanged.

### Added
- Story `Table/ShowingAccountDetailsInDark`.

## [0.8.2] - 2026-11-09

### Fixed
- `CustomTab` in dark mode: the tab bar and the tab panels were `bg-white`, so
  in dark mode they were a white block on a dark page and the token text on
  them (the active tab, count badges, panel content) disappeared. They now use
  `bg-background`. Light mode unchanged (`--background` is white).

### Added
- Story `CustomTab/WithCountBadgesInDark`, asserting the bar and the panel take
  the page background in dark mode.

## [0.8.1] - 2026-11-09

### Added
- `Logo` takes `bare` (drops the black border and padding, for a logo that is its
  own rounded tile, like Timelog's) and `src` (the logo image, default
  `/logo.svg`). Without them `Logo` renders as before.

### Fixed
- `Logo`'s image no longer has the alt text "Cashflowy" in every app. Beside the
  app's name it is decorative (`alt=""`, the name labels the link); shown alone
  (`offering=""`) its alt is "Home".

## [0.8.0] - 2026-11-09

### Changed
- **The line between the phone layout and the desktop layout moved from `md`
  (768px) to Tailwind's `sm` (640px)**, as Tailwind ships it (no theme
  override; `md` stays 768). Why: layout works in CSS pixels, and a window
  filling half of a current laptop screen is 735–756px wide at default scaling
  (e.g. 748 on a MacBook Pro 16 at Larger Text), so it got the phone layout.
  From 640px up it now gets the desktop shell. Phones (360–440) and a third of
  a laptop screen (490–576) keep the phone layout.
- `useIsMobile()` now returns `true` below 640px (was 768), so `Sidebar`
  switches between the phone sheet and the desktop rail at 640.
- The shell components flip at `sm` with it: `Sidebar`/`SidebarInset`
  (rail vs sheet, inset styles, larger touch hit areas, `showOnHover` menu
  actions), `AppBreadcrumbs` (full trail vs back link), `AdminHeader`,
  `SettingsContainer` and `SettingsNavigation` (navigation beside the content
  vs a row above it).
- `Input` and `Textarea` keep 16px text below 640px (so iOS Safari doesn't zoom
  on focus) and use 14px from 640px up (`text-base sm:text-sm`, was
  `md:text-sm`).
- `Calendar` with `numberOfMonths={2}` shows the months side by side from 640px
  (they need about 490px) and stacks them below.

**What apps must do when upgrading:** between 640 and 767px an app now shows the
desktop shell while its own pages may still stack. Move the app's own
phone/desktop classes from `md:` / `max-md:` to `sm:` / `max-sm:`, and change
any hand-written `min-width: 768px` / `max-width: 767px` media queries (e.g. a
desktop shell lock or a phone `overflow: clip` in `globals.css`) and any
`768`/`767` in JS to `640` / `639`. Keep `md:` only where a page wants a roomier
second step (e.g. stat tiles four across). Check pages at 639 and 640 as well as
390 and 1440.

## [0.7.0] - 2026-11-08

### Fixed
- `SettingsContainer` on phones: below `md` the settings navigation now sits
  above the content instead of beside it (which left settings pages ~160px
  wide and clipped at 390px). The content column has `min-w-0`. Desktop is
  unchanged.
- `SettingsNavigation` on phones: one row of links that scrolls sideways when
  it doesn't fit, keeping the current page in view (also after the row changes
  width). The current link has `aria-current="page"`; the nav is labelled
  "Settings". Desktop is unchanged.
- `AppBreadcrumbs` on phones: a page below the top level shows one link back to
  its parent (`‹ Parent`, accessible name "Back to Parent") instead of only the
  current page's name, so a detail page has a way back up without the sidebar.
  Desktop is unchanged.
- `NavItem` (and `NavSubItem` inside it) close the phone sidebar sheet when a
  link is picked, instead of leaving it open over the new page.
- `NavItem` in the phone sheet shows a section's sub-items as the expandable
  list, not the collapsed-desktop popover: the sheet always shows labels,
  whatever the desktop sidebar's collapsed state.
- Story `DataTable/FrozenColumnsStayHighlightedOnHover` checks the highlight
  through the row's selected state: `userEvent.hover` never puts a row in CSS
  `:hover`, so the story failed in every test run.
- CI runs the Storybook tests on `ubuntu-24.04`: Playwright 1.58 can't install
  browsers on `ubuntu-latest` (26.04).

### Added
- Stories at phone and desktop width with play assertions:
  `SettingsContainer` (OnDesktop, OnPhone, OnPhoneLastItem), `AppBreadcrumbs`
  (OnDesktopDeepInApp, OnPhoneDeepInApp, OnPhoneTopLevel), `NavItem`
  (OnPhoneLinkClosesSheet, OnPhoneSubItemClosesSheet).
- Status tokens: `--warning-subtle`, `--warning-subtle-foreground` and `--warning`
  (icon), and `--info-subtle`, for light and dark, with `@theme` mappings
  (`bg-warning-subtle`, `text-warning-subtle-foreground`, `text-warning`,
  `bg-info-subtle`). They are today's transaction-card comment bands, made into
  named tokens: warning-subtle is matched to info-subtle in lightness and chroma,
  so only the hue differs. See design-standards decision 0002.
- Money direction tokens: `--amount-in` and `--amount-out` (`text-amount-in`,
  `text-amount-out`). Same colours the transaction cards render today
  (emerald-700 / amber-700, dark emerald-400 / amber-400).
- Story "foundations/Status and money colours": swatches, the tokens in use,
  contrast measured from the rendered colours (light and dark), and the
  warning/info match, with play functions that fail if a pair drops below AA.

## [0.6.3] - 2026-10-20

### Fixed
- `PageHeader` on phones: the title and `RightButtons` now share one row below
  640px instead of stacking a short title above a lone button. With actions, a
  long title ellipsizes so the actions stay on screen; actions too wide to sit
  beside the title still wrap onto their own row. Titles without actions are
  unchanged, and so is the layout at 640px and up.
- Storybook test runner sizes each story from its `viewport` global, so phone
  stories are tested at phone width instead of 1366×768.

## [0.6.2] - 2026-10-12

### Fixed
- `DataTable` in dark mode: the table's `bg-gray-50/50` tint rendered as a
  muddy grey slab over the dark background; it's now transparent in dark.
  Pinned header/body cells fall back to `--background` instead of white.
  Light mode unchanged.

## [0.6.1] - 2026-10-11

### Fixed
- Dark theme contrast: `--primary-foreground` / `--sidebar-primary-foreground`
  are now near-white (primary button labels were 1.98:1, now 5.03:1);
  `--ring` / `--sidebar-ring` and `--chart-1` lightened to blue-500 (5.29:1 and
  4.71:1). Light theme unchanged.

## [0.6.0] - 2026-10-11

### Added
- `ThemeProvider` (`@fob/lib-ui/components/ThemeProvider`): Light / Dark / System
  theming via `next-themes`. Toggles the `dark` class on `<html>`, defaults to
  light, and persists the choice in localStorage per origin (works for
  self-hosted apps). The app's `<html>` needs `suppressHydrationWarning`.
- `ThemeMenu` (`@fob/lib-ui/components/ThemeMenu`): a "Theme" sub-menu for an
  app's user dropdown.
- Storybook toolbar toggle to preview any story in light or dark.
- `docs/architecture/theming.md`: how theming works and how to wire an app.
- `Table` exposes its scroll container through `containerClassName`.

### Fixed
- Toasts (`Toaster`/`SnackbarProvider`) followed the OS dark setting even in
  light-only apps, because no theme provider was mounted. Under `ThemeProvider`
  they follow the app's theme.

## [0.5.0] - 2026-08-08

### Added
- `DataTable` accepts an opt-in `tableLayout` prop (`"auto"` default, `"fixed"`
  available) — under the default `table-layout: auto`, a `white-space: nowrap`
  cell can never render narrower than its full content width no matter what
  size is declared, which is why truncation didn't work for wide columns.
  `"fixed"` opts in per-consumer without changing existing behavior for
  everyone else.
- Keyboard support for column resizing: the resize handle is focusable
  (`role="separator"`, `tabIndex={0}`), `ArrowLeft`/`ArrowRight` nudge the
  column width, and `Enter`/`Space` auto-fit it — parity with drag/double-click
  for keyboard and screen-reader users.
- Double-click (or Enter/Space) on a column's resize handle auto-fits it to
  its widest currently-rendered cell, measured via an offscreen probe element
  (works regardless of a cell's inner DOM shape — plain text, a Badge, a
  truncate wrapper — and correctly reflects true content width even under
  `tableLayout="fixed"`, where the cell's own box no longer grows to fit).

### Changed
- Resize handle affordance is now a persistently-visible subtle divider
  (darkens on hover/active/drag) instead of a 3px strip at `opacity-0` until
  hover — the old version was easy to miss entirely.
- `SortableHeader`'s button height reduced `h-8` → `h-6`, and `DataTable`'s
  per-size header height/padding is now applied directly on the header cell
  rather than via arbitrary-descendant classes that a hardcoded height on the
  header cell was silently overriding — headers were rendering taller than
  intended regardless of the `size` prop.

### Fixed
- Column pinning set both `left` and `right` sticky offsets whenever *either*
  side had a pinned column, which could produce unpredictable sticky
  positioning once real right-pinned columns existed alongside left-pinned
  ones. Each offset is now only set for the side a column is actually pinned
  to.
- Pinned (frozen) cells need an opaque background to hide horizontally
  scrolled content underneath, which also blocked the row's own
  hover/selected highlight from ever showing through — frozen columns looked
  unresponsive to hover or selection. Fixed via a `--row-bg` custom property
  the row sets on hover/selection that pinned cells read, instead of two
  competing `!important` background rules.
- The resize handle was absolutely positioned without its own header cell
  having `position: relative`, so it escaped to the nearest positioned
  ancestor (the outer scroll wrapper) and every column's handle landed in
  the same wrong place near the table's right edge instead of that column's
  own border.

## [0.4.0] - 2026-03-04

### Changed
- Move amplitude exports from main barrel to dedicated `@fob/lib-ui/amplitude` subpath
- Remove amplitude from direct dependencies; now optional peer dependencies

### Removed
- Amplitude re-exports from main `@fob/lib-ui` entry point (use `@fob/lib-ui/amplitude` instead)

## [0.2.0] - 2026-02-18

### Added

- **CronScheduler component suite** - Complete scheduling UI
  - CronBuilderTabs - Tab-based cron builder interface
  - CronFieldEditor - Field-level cron editing
  - CronPresetButtons - Common schedule presets
  - CronPreview - Visual preview of scheduled runs
  - CronRawInput - Raw cron expression input
  - CronScheduler - Main scheduler component
- **Cron utility functions** (`@fob/lib-ui/utils/cron`)
  - `buildCronExpression` - Construct cron expressions programmatically
  - `getCronDescription` - Human-readable cron descriptions
  - `getNextRuns` - Calculate next execution times
  - `parseCronExpression` - Parse cron strings into components
  - `validateCron` - Validate cron expression syntax
- **New components**
  - AlertBox - Styled alert/notification display
  - AppBreadcrumbs - Application navigation breadcrumbs
  - CustomTab - Custom tab navigation component
  - DatePicker - Date selection with calendar
  - ExportConfirmDialog - Export confirmation modal
  - GoogleIcon - Google Material Design icons
  - Link - Navigation link component
  - Markdown - Markdown content renderer with GFM support
  - MultiSelect - Multi-selection dropdown
  - OutlineToggleGroup - Outlined toggle button group
  - PageHeader - Page header with title and actions
  - Pagination - Pagination controls
  - ProgressProvider - Progress bar provider (bprogress)
  - ServiceWorkerRegistration - PWA service worker setup
  - SnackbarProvider - Toast/snackbar notification system
- **Storybook stories** for all new components
- **GitHub Actions CI workflow** for automated testing

### Changed

- **BREAKING**: Renamed `src/ui/` to `src/primitives/` for cleaner import paths
  - Update imports from `@fob/lib-ui/ui/*` to `@fob/lib-ui/primitives/*`
- Updated package.json exports to reflect new directory structure

### Fixed

- Component rendering bug fix

## [0.1.0] - 2026-01-24

### Added

- Initial UI component library with 40+ shadcn/ui-based components
  - Core inputs: Button, Input, Textarea, Checkbox, Switch, Select, Slider
  - Dialogs: Dialog, AlertDialog, Sheet, Popover, Tooltip
  - Navigation: Tabs, Accordion, Collapsible, Breadcrumb, Sidebar
  - Data display: Table, DataTable with DateHeader, Card, Badge, Avatar
  - Layout: Stack, Separator, Resizable panels, ScrollArea
  - Feedback: Progress, Skeleton, Sonner (toast), Alert
  - Advanced: Command palette, Combobox, Calendar, Timeline, DropdownMenu
  - Typography system with semantic components
  - Toggle and ToggleGroup components
  - Label component
- Storybook v9 configuration with Next.js framework
  - Story files for Button, Dialog, Input, Select, Typography, DateHeader
  - Test runner with JUnit output for CI integration
  - Custom preview and manager configuration
- Next.js compatibility
  - PostCSS configuration for Tailwind CSS v4
  - next.config.mjs with transpilePackages support
- Custom hooks
  - `use-mobile` hook for responsive breakpoint detection
- Utility functions
  - `cn()` helper for className merging (clsx + tailwind-merge)
- Global styles with CSS custom properties for theming
- Package exports for subpath imports (`@fob/lib-ui/ui/*`, `@fob/lib-ui/hooks/*`, etc.)
