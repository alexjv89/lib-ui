# App Launcher in the Top Bar

## Status: IN PROGRESS (~65%)
## Priority: P3: you can switch apps today only by going back to Console home; it's slower, but nothing is broken
## Bet: finopsbricks

Add an app launcher to lib-ui: a grid button at the right end of the top bar that opens a
popover of the apps on that domain (FinOpsBricks or Internal Ops). Like Google's launcher,
but cut down to what about 10 apps need. Every signed-in app gets it through lib-ui's
`AppBreadcrumbs`. Each Console serves its own app list, so one component works on both
domains, and adding an app doesn't need a lib-ui bump in 20 apps.

Mockup (Claude canvas, private): https://claude.ai/artifact/Wq1b1FPVShE7mhPigEQbMv.
It has the desktop popover (with a domain toggle and the assistant column), the phone sheet and
option B with favourites.

---

## Problem Statement

A signed-in user who wants another app has to go to `console.finopsbricks.com`, find the
card and click it, and the card opens in a new tab. No app's top bar links to its siblings. There are 10 live
FinOpsBricks apps (Statements, Ledger, Transactions, Mail, Documents, Master Data,
Snapshots, Tally, Vendors, plus Assistant in beta), and Internal Ops has Timelog and T&E.
Both families share one login per domain (Console's BetterAuth cookie on `.finopsbricks.com`
or `.internalops.ai`), so switching apps needs no extra auth. It's only a navigation gap.

Reference: Google's launcher, recorded on 2026-12-09 (`console.finopsbricks.com/CleanShot
2026-12-09 at 14.57.20.mp4`, not committed).

## What Google's Launcher Does (from the recording)

1. A 3×3-dot button at the top right, between Gemini and the account chip.
2. Clicking it opens a popover of about 350 px: a 3-column grid of tiles (icon + name) that scrolls.
3. **Your favourites** on a white card at the top, the rest below on a tinted background.
4. A pencil button turns on **edit mode** (Cancel / Done, "Drag and drop apps"). You drag apps
   into or out of favourites and reorder them, and the choice is saved per account.
5. Hover tiles, long names truncated (`Merchant …`), about 40 apps in all.
6. It doesn't mark the current app, and apps open in a new tab (in Drive, at least).

## How Others Do It (quick scan)

| Product | Where | What's in it | Personalising |
|---|---|---|---|
| Google Workspace | Top right, waffle | All apps in a grid; favourites on top | Drag to reorder, per user |
| Microsoft 365 | Top left, waffle | Pinned apps + "All apps" list; recent apps auto-pinned | Users pin and unpin; admins pin up to 3 for everyone |
| Atlassian | Top left, grid | Apps you can access, grouped by organisation; "Recommended for you" | No customising (a long-standing request); it switched to opening apps in a new tab in 2024 |
| Zoho One | One Bar, left or top | All Zoho apps | Users dock it at the top or left, icons with or without text |
| Salesforce | Top left, App Launcher | Every app, with search | Search, because orgs have hundreds |

What they share: one grid button, one popover, apps the user can open, and a way to get to the
full catalogue. Favourites, search and recents only appear once there are dozens of apps.
Atlassian and Microsoft both group or filter by organisation, which matches our
per-org apps.

Sources:
[Atlassian: switch between apps and organizations](https://support.atlassian.com/platform-experiences/docs/how-to-switch-between-apps-and-organizations/),
[Atlassian: new app switcher (2024)](https://community.atlassian.com/t5/Atlassian-Platform-articles/We-re-rolling-out-a-new-app-switcher-experience/ba-p/2614142),
[CLOUD-11638 customise the switcher](https://jira.atlassian.com/browse/CLOUD-11638),
[@atlaskit/app-switcher](https://npmjs.com/package/@atlaskit/app-switcher),
[Microsoft: pin apps to the app launcher](https://learn.microsoft.com/en-us/microsoft-365/admin/manage/pin-apps-to-app-launcher),
[Zoho One: One Bar](https://help.zoho.com/portal/en/kb/one/user-guide/one-experience-ui/articles/managing-and-customizing-one-bar).

## Which Features We Need

Following `principles/solve-problems-you-have-seen.md`, the test is whether we've seen the problem with
~10 apps.

| Feature | v1? | Why |
|---|---|---|
| Grid button at the top right, opens a popover | ✅ | The whole ask |
| 3-column tiles, icon + name | ✅ | 9 active apps fill a 3×3 grid with no scrolling |
| Mark the current app | ✅ | Cheap, and it tells you where you are. Google doesn't, and its grid is harder to read because of it |
| Open the same org in the other app (`/orgs/<o_id>`) | ✅ | All apps share Console's org IDs, so links can keep you in your org. Today's Console cards drop you at `/orgs` |
| Experimental apps in their own section | ✅ | Matches the Console home tabs (Active / Experimental) |
| Hide "Coming soon" | ✅ | You can't open them. Console home still shows them |
| Footer link "All apps and organisations in Console" | ✅ | The way to the full catalogue and the org switch. No Console tile |
| Phone: opens as a bottom sheet | ✅ | The popover is too wide for 390 px; the top bar already exists on phones |
| Favourites + drag-to-reorder edit mode | ❌ | That's Google's answer to 40 apps. It needs a mode, a drag library and a per-user settings API. Revisit at 20+ apps |
| Search | ❌ | Salesforce has hundreds of apps; we have 10 |
| Recent apps | ❌ | No sign anyone needs it |
| Show only the apps the org has enabled | ❌ | Orgs don't have entitlements yet. Every user sees every app, as on Console home |
| Admin pinning | ❌ | No such need yet |

## Proposed Solution

### Where it lives

Every signed-in page renders `AppBreadcrumbs` (lib-ui) as its top bar. It's called on
each page (about 250 call sites across 20 apps), not once in a layout, so we won't add a
prop at each call. Instead:

- **`AppHeaderActions` context in lib-ui.** An app wraps its signed-in layout once:
  `<AppHeaderActionsProvider actions={<AppLauncher … />}>`. `AppBreadcrumbs` renders the
  context's actions at the right end of the bar. No page changes.
- The assistant button (see `assistant-side-panel.md`) goes in the same slot. That gives the
  slot two real uses, so it pays for itself rather than being speculative.

### Where the app list comes from

| Option | Pros | Cons |
|---|---|---|
| A. A static list in lib-ui, one per domain | No network, simplest | A new app only shows up in apps that bump lib-ui. Pins today run from v0.9.1 to v0.12.2 across 22 apps, so lists would drift. It also duplicates Console's `apps.js` |
| **B. Each Console serves `GET /api/v1/apps`** (public, cacheable, CORS for its own domain) | One list per domain, already owned by Console. Adding an app means editing Console only | One request, plus a failure case: if it fails, show only the Console link |
| C. Each app passes `apps` | No coupling | 22 copies of the list |

**Recommendation: B.** `AppLauncher` takes `consoleUrl` (from `NEXT_PUBLIC_CONSOLE_URL`,
which apps already have for auth), `currentApp` (slug), `orgId` and `title`. It fetches
`${consoleUrl}/api/v1/apps` (no credentials) when first opened, reads `data`, keeps it in memory,
and builds links as `${app.url}/orgs/${orgId}`. The Console home grid then reads from the same source as the API,
so the list lives in one place per domain.

App shape served by Console: `{ data: [{ slug, name, url, description, status?: "beta" | "soon" }], page_context }`.
`icon` comes later (see Icons).

### Icons

No app has an icon yet: Console cards are text only. v1 uses a monogram tile (the first letters of
the name). The mockup's tiles were coloured; v1's are neutral (`bg-background`, border,
`text-foreground`), because the draft principle "Quiet chrome, clear data" keeps colour for state
and action, and lib-ui has no token pair meant for text on a coloured tile. Real icons go to `design-director` as a separate request, and `icon` in the API
lets them land without a code change.

## Implementation Phases

### Phase 1: Decide ✅
- [x] Alex reviewed the mockup and answered the open questions (see Decisions)
- [x] App list comes from the Console API (option B)

### Phase 2: Console serves the app list ✅
- [x] `console.finopsbricks.com`: `GET /api/v1/apps` from `src/components/home/apps.js` (each app
      has `slug` and `url`; `status` kept). Public: `Access-Control-Allow-Origin: *`, no
      credentials, `Cache-Control: public, max-age=300` (`ed69b92`)
- [x] Console home reads the same module (cards build `${url}/orgs`; no change in behaviour)
- [x] Route tests (`src/__tests__/api/routes/apps.test.js`)
- [x] Same change in `console.internalops.ai` (`35c52ce`; its home cards still link to the app root)
- [x] Both pushed; CI and deploy green; `/api/v1/apps` checked in production on both domains (2026-12-09). Signed-in home pages not smoke-checked: no saved session

### Phase 3: lib-ui component (→ `ux-designer`) 🔄
- [x] `AppHeaderActionsProvider` + right-side slot in `AppBreadcrumbs` (also `AdminHeader`,
      which orchestrator and statements use on some pages). Without a provider the bar is
      pixel-identical to before (8 shots, 390/640/744/1440, light and dark)
- [x] `AppLauncher`: Popover on desktop, Sheet on phones (`sm` breakpoint); current app
      marked; Experimental section; Console footer link; keyboard and focus via Radix
- [x] Stories (`AppLauncher.stories.jsx`): closed, open with current app, Internal Ops list,
      loading, fetch failed, phone, 639 and 640. `fetch` mocked per story
- [x] Before/after screenshots at 390, 640, 744 and 1440; dark mode. axe: 0 violations
- [x] CHANGELOG and `package.json` 0.13.0
- [ ] Real-iPhone check of the bottom sheet (fixed to the screen's bottom edge; emulation
      can't show Safari's toolbar or the home indicator)
- [x] Release lib-ui 0.13.0 (push and tag). 0.13.1 followed: breadcrumbs stay on one line

### Phase 4: Roll out 🔄
- [x] Pilot: ledger (`23a77fe`, lib-ui 0.13.0), live 2026-12-09. Its first deploy failed (server
      `npm ci` killed, out of memory, exit 137), which left the old process on the new build: ledger
      was down until the deploy was re-run. A re-run fixed it; nothing in the change caused it
- [ ] Signed-in smoke of ledger with the launcher open (needs `save-session.mjs` for finopsbricks)
- [ ] Alex reviews the pilot before the rest
- [ ] app-template first (new apps get it for free)
- [ ] Each app: `npm install @fob/lib-ui@github:finopsbricks/lib-ui#v0.13.1` (editing package.json alone
      leaves the lockfile on the old commit), wrap the signed-in layout in the provider with the app's
      Console URL var (`NEXT_PUBLIC_AUTH_SERVICE_URL` in ledger). Watch the deploy: an out-of-memory
      `npm ci` on the server takes the app down until re-run. Apps on v0.9.x/v0.10.x
      may hit other changes from the bump, so check each one's CHANGELOG range
- [ ] statements: it has its own `AppBreadcrumbs` copy (`src/components/AppBreadcrumbs.jsx`),
      so move it to lib-ui's or add the slot there
- [ ] Internal Ops: timelog, tne
- [ ] Ship each through the `ship` skill

## Decisions (Alex, 2026-12-09)

1. **New tab**: tiles open apps in a new tab, as Google does (and as Console home does today).
2. **Same org**: tiles link to `/orgs/<o_id>` in the other app. Every app that will show the launcher
   serves `src/app/orgs/[o_id]/page.jsx` (checked 2026-12-09).
3. **Experimental apps**: shown, in their own section.
4. **Console**: footer link only, no tile.
5. **User menu (`NavUser`)**: stays in the sidebar.

Still open: Phase 1's choice of where the list comes from. B (Console API) is the recommendation,
and Alex said go ahead with the build.

## Known Limitations (seen-vs-imagined: noted, not solved)

- If an app is down, its tile still shows. No health check.
- If the API is slow on first open, the popover shows a short loading state.
- No per-org entitlements: every user sees every app.

## Phase 3 Notes (2026-12-09)

- **Internal Ops shows an Experimental section.** `console.internalops.ai`'s `apps.js` marks T&E
  `status: "beta"`, so the launcher puts T&E under Experimental. The story uses that real list.
  If T&E should be a main tile, change its status in that Console, not the launcher.
- **design-standards `components/breadcrumbs` says the bar "holds nothing else: no actions,
  search or title".** The launcher slot contradicts it. Alex decided the slot here; the
  breadcrumbs page (Anatomy) needs a line for the actions slot.
- **Long trails wrap to two lines at 640 and 744.** The breadcrumb list wraps inside the 48px
  bar; the 36px launcher makes a borderline trail wrap sooner. The wrap was already there
  without the launcher. Proposal: truncate the middle crumbs on narrow desktop widths instead.
- **`text-primary` links fail AA contrast** (axe: `#2b7fff` on white, `#155dfc` on the dark
  popover). The launcher's footer link uses `text-foreground` instead. Proposal: raise the
  `primary` text value in lib-ui's tokens.
- Monograms repeat (Statements/Snapshots "S", Transactions/Tally "T"). Real icons fix it.

## Related Files

- `src/components/AppBreadcrumbs.jsx`: the top bar every app renders
- `src/components/AdminHeader.jsx`: the other top bar (orchestrator, statements)
- `src/components/layout/AppLayout.jsx`: the signed-in shell (sidebar + inset)
- `console.finopsbricks.com/src/components/home/apps.js`: today's FinOpsBricks app list
- `internalops/apps/console.internalops.ai/src/components/home/apps.js`: the Internal Ops list
- `docs/wip/assistant-side-panel.md`: the other action in the same slot
- `docs/wip/public-navbar.md`: the public (signed-out) navbar, which is separate

Standards read: `principles/solve-problems-you-have-seen.md`, `ui/README.md`,
`ui/change-scope.md`, `git-workflow/wip-files.md`, `git-workflow/priority-levels.md`.
Phase 3 also read `ui/visual-verification.md`, `ui/regression-stories.md`, and design-standards
`foundations/responsive`, `foundations/color-usage`, `primitives/color`, `components/popover`,
`components/breadcrumbs`, `components/app-sidebar` (Phones), `ui-patterns/loading`,
`ui-patterns/navigation`, the draft `design-language-exploration/principles.md` and the Depth
section of `docs/study/01-philosophy-and-foundations-draft.md`.
