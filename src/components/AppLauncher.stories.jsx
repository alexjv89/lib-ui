/**
 * AppLauncher Stories - User Journey Pattern
 *
 * The launcher sits in the top bar through `AppHeaderActionsProvider`, as an app wires it. `fetch`
 * is mocked per story. The launcher keeps each console's list for the session, so the loading and
 * error stories use their own console URL and never see a list another story loaded.
 */

import { within, expect, userEvent, waitFor } from 'storybook/test';
import AppLauncher from './AppLauncher';
import AppBreadcrumbs from './AppBreadcrumbs';
import { AppHeaderActionsProvider } from './AppHeaderActions';
import { SidebarInset, SidebarProvider } from '../primitives/sidebar';

const FOB_CONSOLE = 'https://console.finopsbricks.com';
const IOPS_CONSOLE = 'https://console.internalops.ai';

// As console.finopsbricks.com's src/components/home/apps.js serves them.
const FOB_APPS = [
  { slug: 'statements', name: 'Statements', url: 'https://statements.finopsbricks.com', description: 'Manage and reconcile your bank statements' },
  { slug: 'assistant', name: 'Assistant', url: 'https://assistant.finopsbricks.com', description: 'Ask questions across your financial data', status: 'beta' },
  { slug: 'ledger', name: 'Ledger', url: 'https://ledger.finopsbricks.com', description: 'Query and reconcile with a double-entry ledger' },
  { slug: 'txn', name: 'Transactions', url: 'https://txn.finopsbricks.com', description: 'Track and reconcile financial transactions' },
  { slug: 'mail', name: 'Mail', url: 'https://mail.finopsbricks.com', description: "Read, label and reply from your clients' shared mailboxes" },
  { slug: 'documents', name: 'Documents', url: 'https://documents.finopsbricks.com', description: 'Store and track the documents behind your finance processes' },
  { slug: 'mdm', name: 'Master Data', url: 'https://mdm.finopsbricks.com', description: 'Keep one shared record for each vendor, PO and GL account' },
  { slug: 'snapshots', name: 'Snapshots', url: 'https://snapshots.finopsbricks.com', description: 'Dashboards that keep every version of your numbers' },
  { slug: 'tally', name: 'Tally', url: 'https://tally.finopsbricks.com', description: 'Read your TallyPrime companies, even when the PC is off' },
  { slug: 'vendors', name: 'Vendors', url: 'https://vendors.finopsbricks.com', description: 'Give your vendors a portal for their ledger and invoices' },
  { slug: 'gst-india', name: 'GST India', description: 'Track your GSTINs, GSTR-1, 2B and 3B returns and ledgers', status: 'soon' },
  { slug: 'traces-india', name: 'TRACES India', description: 'Track your TDS returns, Form 16 and 16A, and 26AS', status: 'soon' },
];

// As console.internalops.ai's src/components/home/apps.js serves them.
const IOPS_APPS = [
  { slug: 'timelog', name: 'Timelog', url: 'https://timelog.internalops.ai', description: 'Log your time with notes, and see where your days go' },
  { slug: 'tne', name: 'T&E', url: 'https://tne.internalops.ai', description: 'Travel and expense: trips, expenses, claims and approvals', status: 'beta' },
];

const TRAIL = [
  { text: 'Orgs', href: '/orgs' },
  { text: 'Kumar & Rao Associates', href: '/orgs/kr7Qx2mN9pLs' },
  { text: 'Accounts', href: '/orgs/kr7Qx2mN9pLs/accounts' },
  { text: 'HDFC Bank Current Account 50200012345678' },
];

const PHONE = { viewport: { value: 'iphone13', isRotated: false } };

/**
 * Replaces `fetch` for one story, as the console answers: `GET <consoleUrl>/api/v1/apps` without
 * credentials, and `GET <consoleUrl>/api/v1/orgs/<org>/apps` with them (the signed-in user's
 * org). Any other request is a 404.
 * @param {string} console_url
 * @param {{ apps?: object[], status?: number, pending?: boolean }} options
 */
function mockAppsApi(console_url, { apps = [], status = 200, pending = false }) {
  return () => {
    const original_fetch = globalThis.fetch;
    globalThis.fetch = async (url, init) => {
      if (pending) return new Promise(() => {});
      const is_public_list = url === `${console_url}/api/v1/apps` && init?.credentials === 'omit';
      const is_org_list =
        url.startsWith(`${console_url}/api/v1/orgs/`) && url.endsWith('/apps') && init?.credentials === 'include';
      if (!is_public_list && !is_org_list) {
        return new Response('Not found', { status: 404 });
      }
      if (status !== 200) return new Response('Server error', { status });
      return Response.json({ data: apps, page_context: { count: apps.length, total: apps.length, has_more: false } });
    };
    return () => {
      globalThis.fetch = original_fetch;
    };
  };
}

const meta = {
  title: 'components/AppLauncher',
  component: AppLauncher,
  parameters: { layout: 'fullscreen' },
  args: {
    consoleUrl: FOB_CONSOLE,
    currentApp: 'statements',
    orgId: 'kr7Qx2mN9pLs',
    title: 'FinOpsBricks apps',
  },
  beforeEach: mockAppsApi(FOB_CONSOLE, { apps: FOB_APPS }),
  render: (args) => (
    <SidebarProvider>
      <SidebarInset>
        <AppHeaderActionsProvider actions={<AppLauncher {...args} />}>
          <AppBreadcrumbs breadcrumbs={TRAIL} />
          <div className="p-4 text-sm text-muted-foreground">Page content</div>
        </AppHeaderActionsProvider>
      </SidebarInset>
    </SidebarProvider>
  ),
};

export default meta;

/**
 * @param {HTMLElement} canvas_element
 * @param {string} name
 */
async function openLauncher(canvas_element, name = 'FinOpsBricks apps') {
  await userEvent.click(within(canvas_element).getByRole('button', { name }));
  const dialog = await within(document.body).findByRole('dialog', { name });
  // Wait out the opening fade, which starts at opacity 0.
  await waitFor(() => expect(getComputedStyle(dialog).opacity).toBe('1'));
  return dialog;
}

/**
 * USER JOURNEY STORY 1: Closed — the grid button sits at the right end of the top bar.
 */
export const Closed = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'FinOpsBricks apps' });
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    const bar = canvasElement.querySelector('header').getBoundingClientRect();
    await expect(bar.right - button.getBoundingClientRect().right).toBeLessThanOrEqual(16);
    await expect(within(document.body).queryByRole('dialog')).toBeNull();
  },
};

/**
 * USER JOURNEY STORY 2: In Statements, opening the launcher — the apps, Statements marked,
 * Assistant under Experimental, Coming soon hidden, and the Console link.
 */
export const OpenWithCurrentApp = {
  play: async ({ canvasElement }) => {
    const dialog = await openLauncher(canvasElement);
    const panel = within(dialog);
    const ledger = await panel.findByRole('link', { name: /Ledger/ });
    await expect(ledger).toHaveAttribute('href', 'https://ledger.finopsbricks.com/orgs/kr7Qx2mN9pLs');
    await expect(ledger).toHaveAttribute('target', '_blank');
    await expect(ledger).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(panel.getByRole('link', { name: /Statements/ })).toHaveAttribute('aria-current', 'true');
    await expect(ledger).not.toHaveAttribute('aria-current');
    const experimental = panel.getByRole('region', { name: 'Experimental' });
    await expect(within(experimental).getByRole('link', { name: /Assistant/ })).toBeVisible();
    await expect(panel.queryByText('GST India')).toBeNull();
    await expect(panel.queryByText('TRACES India')).toBeNull();
    await expect(panel.getByRole('link', { name: /All apps and organisations in Console/ })).toHaveAttribute('href', FOB_CONSOLE);
    await expect(dialog.getBoundingClientRect().width).toBeLessThanOrEqual(344);
  },
};

/**
 * USER JOURNEY STORY 2b: The org's admin switched Ledger and Assistant off in Console, so the
 * launcher leaves them out (the org's own list, read with the user's session).
 */
export const SomeAppsOffForTheOrg = {
  args: { consoleUrl: 'https://console-org.finopsbricks.com' },
  beforeEach: mockAppsApi('https://console-org.finopsbricks.com', {
    apps: FOB_APPS.filter((app) => app.status !== 'soon').map((app) => ({
      ...app,
      enabled: !['ledger', 'assistant'].includes(app.slug),
    })),
  }),
  play: async ({ canvasElement }) => {
    const dialog = await openLauncher(canvasElement);
    const panel = within(dialog);
    await expect(await panel.findByRole('link', { name: /Statements/ })).toBeVisible();
    await expect(panel.queryByRole('link', { name: /Ledger/ })).toBeNull();
    await expect(panel.queryByRole('region', { name: 'Experimental' })).toBeNull();
  },
};

/**
 * USER JOURNEY STORY 3: In Timelog on Internal Ops, outside an org — two apps, linked to /orgs.
 */
export const InternalOpsList = {
  args: { consoleUrl: IOPS_CONSOLE, currentApp: 'timelog', orgId: undefined, title: 'Internal Ops apps' },
  beforeEach: mockAppsApi(IOPS_CONSOLE, { apps: IOPS_APPS }),
  play: async ({ canvasElement }) => {
    const dialog = await openLauncher(canvasElement, 'Internal Ops apps');
    const panel = within(dialog);
    const timelog = await panel.findByRole('link', { name: /Timelog/ });
    await expect(timelog).toHaveAttribute('href', 'https://timelog.internalops.ai/orgs');
    await expect(timelog).toHaveAttribute('aria-current', 'true');
    const experimental = panel.getByRole('region', { name: 'Experimental' });
    await expect(within(experimental).getByRole('link', { name: /T&E/ })).toHaveAttribute('href', 'https://tne.internalops.ai/orgs');
    await expect(panel.getAllByRole('listitem')).toHaveLength(2);
    await expect(panel.getByRole('link', { name: /Console/ })).toHaveAttribute('href', IOPS_CONSOLE);
  },
};

/**
 * USER JOURNEY STORY 4: Console is slow — a loading line, and the Console link already works.
 */
export const Loading = {
  args: { consoleUrl: 'https://console-loading.finopsbricks.com' },
  beforeEach: mockAppsApi('https://console-loading.finopsbricks.com', { pending: true }),
  play: async ({ canvasElement }) => {
    const panel = within(await openLauncher(canvasElement));
    await expect(panel.getByRole('status')).toHaveTextContent('Loading apps…');
    await expect(panel.queryAllByRole('listitem')).toHaveLength(0);
    await expect(panel.getByRole('link', { name: /Console/ })).toBeVisible();
  },
};

/**
 * USER JOURNEY STORY 5: Console is down — a short message, and the Console link still shows.
 */
export const FetchError = {
  args: { consoleUrl: 'https://console-down.finopsbricks.com' },
  beforeEach: mockAppsApi('https://console-down.finopsbricks.com', { status: 500 }),
  play: async ({ canvasElement }) => {
    const panel = within(await openLauncher(canvasElement));
    await expect(await panel.findByRole('alert')).toHaveTextContent("Couldn't load the apps");
    await expect(panel.queryAllByRole('listitem')).toHaveLength(0);
    await expect(panel.getByRole('link', { name: /All apps and organisations in Console/ })).toHaveAttribute('href', 'https://console-down.finopsbricks.com');
  },
};

/**
 * USER JOURNEY STORY 6: On a phone — the button fits beside the back link, and the apps open in a
 * sheet from the bottom of the screen.
 */
export const OnPhone = {
  globals: PHONE,
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('button', { name: 'FinOpsBricks apps' });
    await expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
    await expect(within(canvasElement).getByTestId('breadcrumb-parent')).toBeVisible();
    const dialog = await openLauncher(canvasElement);
    await within(dialog).findByRole('link', { name: /Ledger/ });
    await waitFor(() => expect(Math.round(dialog.getBoundingClientRect().bottom)).toBe(window.innerHeight));
    await expect(dialog.getBoundingClientRect().width).toBe(window.innerWidth);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};

/**
 * USER JOURNEY STORY 7: One pixel below sm (639) — still the phone sheet.
 */
export const JustBelowSm = {
  globals: { viewport: { value: 'below_sm', isRotated: false } },
  play: async ({ canvasElement }) => {
    const dialog = await openLauncher(canvasElement);
    await expect(dialog).toHaveAttribute('data-slot', 'sheet-content');
  },
};

/**
 * USER JOURNEY STORY 8: At sm (640) — the popover under the button.
 */
export const AtSm = {
  globals: { viewport: { value: 'at_sm', isRotated: false } },
  play: async ({ canvasElement }) => {
    const dialog = await openLauncher(canvasElement);
    await expect(dialog).toHaveAttribute('data-slot', 'popover-content');
  },
};
