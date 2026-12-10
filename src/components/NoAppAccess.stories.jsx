/**
 * NoAppAccess Stories - User Journey Pattern
 *
 * An org member who holds no role for an app (no `<slug>:admin` or `<slug>:member`) opens that
 * org in the app. The app's org layout renders this page in place of the org's pages, under the
 * app's top bar in the sidebar inset, as rendered here: `AppBreadcrumbs` and a container with the
 * apps' `MainContainer` margins. There is no admin story: an org admin opens every app.
 */

import { within, expect } from 'storybook/test';
import NoAppAccess from './NoAppAccess';
import AppBreadcrumbs from './AppBreadcrumbs';
import { SidebarInset, SidebarProvider } from '../primitives/sidebar';

const CONSOLE = 'https://console.finopsbricks.com';
const ORG_ID = 'kr7Qx2mN9pLs';
const LONG_ORG_NAME = 'Sri Venkateswara Agro Industries and Cold Storage Private Limited';
const LONG_APP_NAME = 'Purchase Orders and Vendor Payments';

const DESKTOP = { viewport: { value: 'desktop', isRotated: false } }; // 1440
const PHONE = { viewport: { value: 'iphonese2', isRotated: false } }; // 375

const meta = {
  title: 'components/NoAppAccess',
  component: NoAppAccess,
  parameters: { layout: 'fullscreen' },
  args: {
    appName: 'Ledger',
    orgName: 'Kumar & Rao Associates',
    consoleUrl: CONSOLE,
    orgId: ORG_ID,
  },
  render: (args) => (
    <SidebarProvider>
      <SidebarInset>
        <AppBreadcrumbs
          breadcrumbs={[
            { text: 'Orgs', href: '/orgs' },
            { text: args.orgName },
          ]}
        />
        <div className="m-3 my-2">
          <NoAppAccess {...args} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  ),
};

export default meta;

/**
 * The full message: the whole title, who can give access, and the link to the org in Console.
 * @param {HTMLElement} canvas_element
 * @param {{ app: string, org: string }} names
 */
async function expectRefusal(canvas_element, { app, org }) {
  const canvas = within(canvas_element);
  const alert = canvas.getByRole('alert');
  const title = within(alert).getByText(`You don't have access to ${app} in ${org}`);
  await expect(title).toBeVisible();
  await expect(title.scrollHeight).toBeLessThanOrEqual(title.clientHeight);
  await expect(within(alert).getByText(`Ask an org admin or a ${app} admin to give you access.`)).toBeVisible();
  const see_apps = canvas.getByRole('link', { name: 'See your apps in Console' });
  await expect(see_apps).toHaveAttribute('href', `${CONSOLE}/orgs/${ORG_ID}`);
  await expect(see_apps).not.toHaveAttribute('target');
  await expect(see_apps.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

/**
 * USER JOURNEY STORY 1: A member without a Ledger role opens Ledger for their org — they're told
 * who can give access, and can see the apps they can open in Console.
 */
export const Member = {
  globals: DESKTOP,
  play: async ({ canvasElement }) => {
    await expectRefusal(canvasElement, { app: 'Ledger', org: 'Kumar & Rao Associates' });
    await expect(within(canvasElement).getAllByRole('link', { name: /Console/ })).toHaveLength(1);
  },
};

/**
 * USER JOURNEY STORY 2: A long app name and a long legal org name — the title wraps instead of
 * being cut off.
 */
export const LongNames = {
  args: { orgName: LONG_ORG_NAME, appName: LONG_APP_NAME },
  globals: { viewport: { value: 'half_laptop', isRotated: false } },
  play: async ({ canvasElement }) => {
    await expectRefusal(canvasElement, { app: LONG_APP_NAME, org: LONG_ORG_NAME });
  },
};

/**
 * USER JOURNEY STORY 3: A member on a 375 phone — the top bar's back link, the whole title, the
 * link on screen, no sideways scroll.
 */
export const MemberOnPhone = {
  globals: PHONE,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId('breadcrumb-parent')).toBeVisible();
    await expectRefusal(canvasElement, { app: 'Ledger', org: 'Kumar & Rao Associates' });
  },
};

/**
 * USER JOURNEY STORY 4: Long app and org names on a 375 phone — the title wraps over several
 * lines and the link stays on screen.
 */
export const MemberOnPhoneLongNames = {
  args: { orgName: LONG_ORG_NAME, appName: LONG_APP_NAME },
  globals: PHONE,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('breadcrumb-parent')).toBeVisible();
    await expectRefusal(canvasElement, { app: LONG_APP_NAME, org: LONG_ORG_NAME });
    const title = canvas.getByText(`You don't have access to ${LONG_APP_NAME} in ${LONG_ORG_NAME}`);
    await expect(title.getBoundingClientRect().height).toBeGreaterThan(30);
  },
};
