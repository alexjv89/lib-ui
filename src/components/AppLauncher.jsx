'use client';

import React from 'react';
import { Grip, Loader2 } from 'lucide-react';
import { Button } from '../primitives/button';
import { Popover, PopoverContent, PopoverTrigger } from '../primitives/popover';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '../primitives/sheet';
import { useIsMobile } from '../hooks/use-mobile';
import { cn } from '../lib/utils';

/**
 * @typedef {{ slug: string, name: string, url?: string, description?: string, status?: 'beta' | 'soon', enabled?: boolean }} LauncherApp
 */

// Each list (a console's, or an org's on that console), kept for the session once it loads. A
// failed load isn't kept, so opening the launcher again retries.
const apps_by_url = new Map();

/**
 * @param {string} name
 * @returns {string} The first letters of the first two words: "Master Data" → "MD"
 */
function monogram(name) {
  return name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();
}

/**
 * @param {{ app: LauncherApp, href: string, current: boolean }} props
 * @returns {React.JSX.Element}
 */
function AppTile({ app, href, current }) {
  return (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-current={current ? 'true' : undefined}
        className={cn(
          'flex flex-col items-center gap-1.5 rounded-lg px-1 py-2.5 outline-none transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50',
          current && 'bg-accent ring-1 ring-primary/50'
        )}
      >
        <span
          aria-hidden="true"
          className="flex size-11 items-center justify-center rounded-lg border bg-background text-sm font-semibold text-foreground"
        >
          {monogram(app.name)}
        </span>
        <span className="w-full truncate text-center text-xs text-foreground">{app.name}</span>
      </a>
    </li>
  );
}

/**
 * @param {{ apps: LauncherApp[], currentApp?: string, orgId?: string }} props
 * @returns {React.JSX.Element}
 */
function AppGrid({ apps, currentApp, orgId }) {
  return (
    <ul className="grid grid-cols-3 gap-1">
      {apps.map((app) => (
        <AppTile
          key={app.slug}
          app={app}
          href={orgId ? `${app.url}/orgs/${orgId}` : `${app.url}/orgs`}
          current={app.slug === currentApp}
        />
      ))}
    </ul>
  );
}

/**
 * The launcher's body, shared by the desktop popover and the phone sheet.
 * @param {{ state: { status: 'loading' | 'error' | 'loaded', apps?: LauncherApp[] }, consoleUrl: string, currentApp?: string, orgId?: string }} props
 * @returns {React.JSX.Element}
 */
function LauncherBody({ state, consoleUrl, currentApp, orgId }) {
  const shown_apps = state.apps?.filter((app) => app.enabled !== false) ?? [];
  const active_apps = shown_apps.filter((app) => !app.status);
  const experimental_apps = shown_apps.filter((app) => app.status === 'beta');
  const experimental_id = React.useId();
  return (
    <>
      {state.status === 'loading' && (
        <p role="status" className="flex items-center gap-2 px-4 pb-4 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Loading apps…
        </p>
      )}
      {state.status === 'error' && (
        <p role="alert" className="px-4 pb-4 text-sm text-muted-foreground">
          Couldn&apos;t load the apps. Close this and try again, or open Console.
        </p>
      )}
      {state.status === 'loaded' && (
        <>
          <div className="px-2 pb-2">
            <AppGrid apps={active_apps} currentApp={currentApp} orgId={orgId} />
          </div>
          {experimental_apps.length > 0 && (
            <section aria-labelledby={experimental_id} className="border-t bg-muted px-2 pt-2 pb-2">
              <h3 id={experimental_id} className="px-2 pb-1 text-xs font-medium text-foreground">
                Experimental
              </h3>
              <AppGrid apps={experimental_apps} currentApp={currentApp} orgId={orgId} />
            </section>
          )}
        </>
      )}
      <div className="border-t px-4 py-3">
        <a
          href={consoleUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-sm text-sm font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          All apps and organisations in Console <span aria-hidden="true">→</span>
        </a>
      </div>
    </>
  );
}

/**
 * A grid button for the right end of the top bar that opens the apps on this domain: a popover
 * from `sm` (640px) up, a bottom sheet on phones. With `orgId` the list is that org's,
 * `${consoleUrl}/api/v1/orgs/${orgId}/apps` (signed in, credentials sent), and apps the org's admin
 * switched off are left out; without it, it's `${consoleUrl}/api/v1/apps`. It's fetched when the
 * launcher first opens and kept in memory for the session. Apps without a status are listed
 * first, "beta" apps under Experimental, and "soon" apps are hidden. Tiles open the app in a new
 * tab, in the same org when `orgId` is set.
 * @param {{
 *   consoleUrl: string,
 *   currentApp?: string,
 *   orgId?: string,
 *   title?: string,
 * }} props - `consoleUrl` e.g. "https://console.finopsbricks.com"; `currentApp` the app's slug,
 *   marked in the grid; `orgId` the current org; `title` e.g. "FinOpsBricks apps"
 * @returns {React.JSX.Element}
 */
export default function AppLauncher({ consoleUrl, currentApp, orgId, title = 'Apps' }) {
  const is_mobile = useIsMobile();
  const [open, setOpen] = React.useState(false);
  const apps_url = orgId
    ? `${consoleUrl}/api/v1/orgs/${encodeURIComponent(orgId)}/apps`
    : `${consoleUrl}/api/v1/apps`;
  const [state, setState] = React.useState(() => {
    const cached = apps_by_url.get(apps_url);
    return cached ? { status: 'loaded', apps: cached } : { status: 'loading' };
  });
  const title_id = React.useId();

  React.useEffect(() => {
    if (!open || state.status === 'loaded') return;
    let cancelled = false;
    setState({ status: 'loading' });
    fetch(apps_url, { credentials: orgId ? 'include' : 'omit' })
      .then((response) => {
        if (!response.ok) throw new Error(`GET ${apps_url}: ${response.status}`);
        return response.json();
      })
      .then(({ data }) => {
        apps_by_url.set(apps_url, data);
        if (!cancelled) setState({ status: 'loaded', apps: data });
      })
      .catch(() => {
        if (!cancelled) setState({ status: 'error' });
      });
    return () => {
      cancelled = true;
    };
    // Not on state: a loaded list stays; a failed load retries when the launcher opens again.
  }, [open, apps_url]);

  const trigger = (
    <Button variant="ghost" size="icon" className="rounded-full" aria-label={title}>
      <Grip className="size-5" aria-hidden="true" />
    </Button>
  );
  const body = <LauncherBody state={state} consoleUrl={consoleUrl} currentApp={currentApp} orgId={orgId} />;

  if (is_mobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>{trigger}</SheetTrigger>
        <SheetContent side="bottom" className="max-h-dvh gap-0 overflow-y-auto" aria-describedby={undefined}>
          <SheetHeader className="pb-2">
            <SheetTitle className="text-sm">{title}</SheetTitle>
          </SheetHeader>
          {body}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="end" className="w-86 p-0" aria-labelledby={title_id}>
        <h2 id={title_id} className="px-4 pt-4 pb-2 text-sm font-semibold">{title}</h2>
        {body}
      </PopoverContent>
    </Popover>
  );
}
