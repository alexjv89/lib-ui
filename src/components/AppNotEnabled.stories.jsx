/**
 * AppNotEnabled Stories - User Journey Pattern
 *
 * An org admin turned an app off for their org in Console, and someone opens that org in the app.
 * The app's org layout renders this page in place of the org's pages, under the app's top bar in
 * the sidebar inset, as rendered here: `AppBreadcrumbs` and a container with the apps'
 * `MainContainer` margins.
 */

import { within, expect } from 'storybook/test';
import AppNotEnabled from './AppNotEnabled';
import AppBreadcrumbs from './AppBreadcrumbs';
import { SidebarInset, SidebarProvider } from '../primitives/sidebar';

const CONSOLE = 'https://console.finopsbricks.com';
const ORG_ID = 'kr7Qx2mN9pLs';
const LONG_ORG_NAME = 'Sri Venkateswara Agro Industries and Cold Storage Private Limited';

const DESKTOP = { viewport: { value: 'desktop', isRotated: false } }; // 1440
const PHONE = { viewport: { value: 'iphonese2', isRotated: false } }; // 375

const meta = {
  title: 'components/AppNotEnabled',
  component: AppNotEnabled,
  parameters: { layout: 'fullscreen' },
  args: {
    appName: 'Ledger',
    orgName: 'Kumar & Rao Associates',
    consoleUrl: CONSOLE,
    orgId: ORG_ID,
    isOrgAdmin: false,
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
          <AppNotEnabled {...args} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  ),
};

export default meta;

/**
 * The full message: the title, a line that says who can turn the app on, and the two links.
 * @param {HTMLElement} canvas_element
 * @param {{ app: string, org: string }} names
 */
async function expectRefusal(canvas_element, { app, org }) {
  const alert = within(canvas_element).getByRole('alert');
  const title = within(alert).getByText(`${app} isn't turned on for ${org}`);
  await expect(title).toBeVisible();
  await expect(title.scrollHeight).toBeLessThanOrEqual(title.clientHeight);
  await expect(within(canvas_element).getByRole('link', { name: "See this org's other apps" }))
    .toHaveAttribute('href', `${CONSOLE}/orgs/${ORG_ID}`);
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
}

/**
 * USER JOURNEY STORY 1: An org admin opens Ledger for an org that has it off — they can turn it on.
 */
export const AsOrgAdmin = {
  args: { isOrgAdmin: true },
  globals: DESKTOP,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectRefusal(canvasElement, { app: 'Ledger', org: 'Kumar & Rao Associates' });
    await expect(canvas.getByText('You can turn it on in Console.')).toBeVisible();
    const turn_on = canvas.getByRole('link', { name: 'Turn it on in Console' });
    await expect(turn_on).toHaveAttribute('href', `${CONSOLE}/orgs/${ORG_ID}/settings/apps`);
    await expect(turn_on).not.toHaveAttribute('target');
    await expect(canvas.queryByText(/Ask an org admin/)).toBeNull();
  },
};

/**
 * USER JOURNEY STORY 2: A member opens Ledger for an org that has it off — they're told to ask an
 * org admin, and can see the org's apps in Console.
 */
export const AsMember = {
  globals: DESKTOP,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectRefusal(canvasElement, { app: 'Ledger', org: 'Kumar & Rao Associates' });
    await expect(canvas.getByText('Ask an org admin to turn it on in Console.')).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'See apps in Console' }))
      .toHaveAttribute('href', `${CONSOLE}/orgs/${ORG_ID}/settings/apps`);
    await expect(canvas.queryByRole('link', { name: 'Turn it on in Console' })).toBeNull();
  },
};

/**
 * USER JOURNEY STORY 3: An org with a long legal name — the title wraps instead of being cut off.
 */
export const LongOrgName = {
  args: { orgName: LONG_ORG_NAME, appName: 'Master Data' },
  globals: { viewport: { value: 'half_laptop', isRotated: false } },
  play: async ({ canvasElement }) => {
    await expectRefusal(canvasElement, { app: 'Master Data', org: LONG_ORG_NAME });
  },
};

/**
 * USER JOURNEY STORY 4: An org admin on a 375 phone — the top bar's back link, the whole title,
 * both links, no sideways scroll.
 */
export const AsOrgAdminOnPhone = {
  args: { isOrgAdmin: true },
  globals: PHONE,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('breadcrumb-parent')).toBeVisible();
    await expectRefusal(canvasElement, { app: 'Ledger', org: 'Kumar & Rao Associates' });
    await expect(canvas.getByRole('link', { name: 'Turn it on in Console' })).toBeVisible();
  },
};

/**
 * USER JOURNEY STORY 5: A member on a 375 phone, with a long org name — the title wraps over
 * several lines and the links stay on screen.
 */
export const AsMemberOnPhoneLongOrgName = {
  args: { orgName: LONG_ORG_NAME },
  globals: PHONE,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByTestId('breadcrumb-parent')).toBeVisible();
    await expectRefusal(canvasElement, { app: 'Ledger', org: LONG_ORG_NAME });
    const title = canvas.getByText(`Ledger isn't turned on for ${LONG_ORG_NAME}`);
    await expect(title.getBoundingClientRect().height).toBeGreaterThan(30);
    const see_apps = canvas.getByRole('link', { name: 'See apps in Console' });
    await expect(see_apps.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
  },
};
