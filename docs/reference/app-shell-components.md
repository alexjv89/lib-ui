# App Shell Components: Top Bar and Org Pages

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
under `AppBreadcrumbs` inside the app's `MainContainer`, as the stories do. Both link in the same tab.

- `AppNotEnabled` (`appName`, `orgName`, `consoleUrl`, `orgId`, `isOrgAdmin`): the org's admin
  turned the app off in Console. "<App> isn't turned on for <org>", then "Turn it on in Console"
  for admins, or "Ask an org admin…" with "See apps in Console" for others (both to
  `${consoleUrl}/orgs/<orgId>/settings/apps`), and "See this org's other apps"
  (`${consoleUrl}/orgs/<orgId>`).
- `NoAppAccess` (`appName`, `orgName`, `consoleUrl`, `orgId`): the user has no role for the app in
  that org (Console's `org.my_apps[<slug>]` is missing). "You don't have access to <App> in <org>",
  "Ask an org admin or a <App> admin to give you access.", and "See your apps in Console".
