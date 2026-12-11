/**
 * AdminHeader Stories - User Journey Pattern
 *
 * AdminHeader takes its primitives from the `@alexjv89/lib-ui` package, so the stories wrap it in that
 * package's `SidebarProvider`.
 */

import { within, expect } from 'storybook/test';
import { SidebarInset, SidebarProvider } from '@alexjv89/lib-ui';
import AdminHeader from './AdminHeader';
import AppLauncher from './AppLauncher';
import { AppHeaderActionsProvider } from './AppHeaderActions';

const LONG_NAME = 'CITARA PLEX PRIVATE LIMITED - (from 1-Apr-25) - (from 1-Apr-26)';

const meta = {
  title: 'components/AdminHeader',
  component: AdminHeader,
  parameters: { layout: 'fullscreen' },
  args: {
    breadcrumbs: [
      { text: 'Orgs', href: '/admin/orgs' },
      { text: LONG_NAME, href: '/admin/orgs/c1' },
      { text: 'Members', href: '/admin/orgs/c1/members' },
      { text: 'Invite member' },
    ],
  },
  render: (args) => (
    <SidebarProvider>
      <SidebarInset>
        <AppHeaderActionsProvider actions={<AppLauncher consoleUrl="https://console.finopsbricks.com" title="FinOpsBricks apps" />}>
          <AdminHeader {...args} />
        </AppHeaderActionsProvider>
      </SidebarInset>
    </SidebarProvider>
  ),
};

export default meta;

/**
 * The trail is one line inside the 48px bar, the current page is whole, and the launcher keeps
 * its 36px after it.
 * @param {HTMLElement} canvas_element
 */
async function expectOneLineTrail(canvas_element) {
  const canvas = within(canvas_element);
  const bar = canvas_element.querySelector('header').getBoundingClientRect();
  const list = canvas_element.querySelector('[data-slot="breadcrumb-list"]').getBoundingClientRect();
  await expect(list.height).toBeLessThanOrEqual(bar.height);
  await expect(canvas.getByRole('link', { name: LONG_NAME })).toHaveAttribute('title', LONG_NAME);
  const page = canvas.getByText('Invite member');
  await expect(page.scrollWidth).toBeLessThanOrEqual(page.clientWidth);
  const launcher = canvas.getByRole('button', { name: 'FinOpsBricks apps' });
  await expect(launcher.getBoundingClientRect().width).toBe(36);
  await expect(launcher.getBoundingClientRect().left).toBeGreaterThanOrEqual(page.getBoundingClientRect().right);
}

/**
 * USER JOURNEY STORY 1: Half a laptop screen (744), an org with a long name — one line.
 */
export const LongNameAt744 = {
  globals: { viewport: { value: 'half_laptop', isRotated: false } },
  play: async ({ canvasElement }) => expectOneLineTrail(canvasElement),
};

/**
 * USER JOURNEY STORY 2: A small laptop (1024) — one line.
 */
export const LongNameAt1024 = {
  globals: { viewport: { value: 'laptop', isRotated: false } },
  play: async ({ canvasElement }) => expectOneLineTrail(canvasElement),
};
