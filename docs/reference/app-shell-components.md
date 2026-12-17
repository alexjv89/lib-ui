# App Shell Components: Page Frame, Filter Panel, Page Tabs, Top Bar and Org Pages

## Page frame

A signed-in page is `AppLayout` (one time, in the app's layout), then `AppBreadcrumbs` and
`MainContainer` in each page. The app adds no height, no lock and no scroll CSS of its own.

- `AppLayout` (`sidebar`, `sidebarProps`, `children`): the shell. From `sm` (640px) it is as tall as
  the window (`dvh`) and the document does not scroll: the panes do. Below `sm` the document
  scrolls and the breadcrumb bar sticks to the window. It must be the only thing on the page that
  takes height: a banner goes inside it, not above it.
- `MainContainer` (`className`, `children`): the content area, a flex column that takes the height
  that is left and scrolls when its content is taller. Its space (12px at the sides, 8px at the top
  and bottom) is padding, so the focus ring of a control at its edge is whole. Change the space with
  `p-*`. A margin class (`m-*`, with no breakpoint prefix) replaces the padding on that side.
  It is a scroll container at every width, so on a phone a sticky element inside it needs
  `className="max-sm:overflow-y-visible"`.
- A page without `MainContainer` scrolls in the shell, under the sticky bar. Nothing is cut off, but
  a table cannot fill the window.
- An app that still has its own lock (`body` at 100vh with `overflow: hidden`, or `html` and `body`
  locked from `sm`) looks the same with and without it. Remove the lock when you can.

### A table that fills the page

Every box between `MainContainer` and the table passes its height on: `flex-1 min-h-0`, or `h-full`.
One box without it, and the page scrolls in place of the table, and takes the header and the pager
with it.

```jsx
<>
  <AppBreadcrumbs breadcrumbs={breadcrumbs} />
  <MainContainer>
    <PageHeader header="Statements" />
    <div className="min-h-0 flex-1">
      <DataTable mode="server" columns={columns} data={rows} total={total} pageSize={100} />
    </div>
  </MainContainer>
</>
```

### Scrollbars

`styles/globals.css` has two classes. Put one on every box that scrolls.

- `scrollbar-auto-hide`: a thin scrollbar in the text colour at 20%, in light and dark mode.
- `scrollbar-hide`: no scrollbar, for a row that scrolls sideways.

## Filter panel

A list with its filters. From `sm` the panel is a 333px column on the left that folds to a 48px rail.
Below `sm` it is a dialog that a floating button opens. When to use it:
design-standards `components/filter-panel`.

- `FoldFilterContainer` (`columnOne`, `columnTwo`, `searchParams`, `filterKeys`, `title`,
  `initialIsCollapsed`, `onToggleCollapse`): the layout. `columnOne` is the filter form,
  `columnTwo` the list. `filterKeys` are the URL parameters that count as a filter; their number
  shows on the button. The panel folds by itself 0.8 seconds after the user applies new filters, and
  not when the page opens with filters in the URL. If the focus was in the panel, it goes to the
  button that unfolds it. A click on the fold button keeps the focus on that button.
  `onToggleCollapse` is called only when the user folds or unfolds the panel.
- `FoldFilterContainerWithState` (the same props, without `onToggleCollapse`): also remembers the
  user's choice, in the cookie `sidebar_collapsed` (`true` or `false`, one year). The page reads it
  on the server.
- `FilterContainer` (`children`, `onSubmit`, `onReset`, `title`, `defaultExpanded`,
  `onExpandedChange`, `submitButtonText`, `resetButtonText`, `loading`): the form, with Reset and
  Apply, in a box that opens and closes. In the phone dialog it has no box.
- `FilterField` (`label`, `children`, `size`, `htmlFor`): one field. `size` is `full`, `half` or
  `third`. Give `htmlFor` the `id` of the input, so that the label names it.

- `FilterTrigger` (`isOpen`, `onClick`, `applied_filters_count`, `variant`, `className`): the icon
  button of the panel, which `FoldFilterContainer` renders. Its name is "Show filters" or "Hide
  filters", with the count: "Show filters, 2 applied".

The app writes the fields, and what Apply and Reset do to the URL.

```jsx
// page.jsx (server)
const is_collapsed = (await cookies()).get('sidebar_collapsed')?.value === 'true';

// the list (client), in MainContainer below PageHeader
<FoldFilterContainerWithState
  searchParams={searchParams}
  filterKeys={['date_from', 'date_to', 'account']}
  initialIsCollapsed={is_collapsed}
  columnOne={<SideFilter searchParams={searchParams} />}
  columnTwo={
    <div className="flex h-full flex-col gap-2">
      <StatsBarContainer items={stats} />
      <div className="min-h-0 flex-1"><DataTable mode="server" {...table} /></div>
    </div>
  }
/>
```

## Page tabs

`CustomTab` (`tabs`, `tabName`, `keepMounted`) has the open tab in the URL (`?tab=`). Names that do not
fit scroll sideways in their own row, and the row keeps the open tab in view. Keep the names short
enough to fit a phone when you can: the row has no scrollbar.

## Top bar

- `AppBreadcrumbs`, `AdminHeader`: the sticky breadcrumb bar every signed-in page renders.
- `AppHeaderActionsProvider` (`actions` node): wrap an app's signed-in layout once, and both bars
  render `actions` at their right end. Without a provider the bars do not change.
- `AppHeaderActionsSlot`: the provider's actions, for an app's own top bar component.
- `AppLauncher` (`consoleUrl`, `currentApp`, `orgId`, `title`): the grid button for that slot. It
  gets `${consoleUrl}/api/v1/apps` when it first opens (kept for the session), opens a popover
  from `sm` up and a bottom sheet on phones. A tile opens `<url>/orgs/<orgId>` in a new tab.

```jsx
<AppHeaderActionsProvider
  actions={<AppLauncher consoleUrl={process.env.NEXT_PUBLIC_AUTH_SERVICE_URL} currentApp="ledger" orgId={o_id} title="FinOpsBricks apps" />}
>
  {children}
</AppHeaderActionsProvider>
```

## Org pages an app shows instead of its own

Check `AppNotEnabled` first, then `NoAppAccess`: an app that is off says so first. Render each
under `AppBreadcrumbs` inside `MainContainer`. Both link in the same tab.

- `AppNotEnabled` (`appName`, `orgName`, `consoleUrl`, `orgId`, `isOrgAdmin`): the org's admin
  turned the app off in Console. "<App> isn't turned on for <org>", then "Turn it on in Console"
  for admins, or "Ask an org admin…" with "See apps in Console" for others (both to
  `${consoleUrl}/orgs/<orgId>/settings/apps`), and "See this org's other apps"
  (`${consoleUrl}/orgs/<orgId>`).
- `NoAppAccess` (`appName`, `orgName`, `consoleUrl`, `orgId`): the user has no role for the app in
  that org (Console's `org.my_apps[<slug>]` is missing). "You don't have access to <App> in <org>",
  "Ask an org admin or a <App> admin to give you access.", and "See your apps in Console".
