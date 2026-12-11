/**
 * ThemeProvider Stories - User Journey Pattern
 *
 * A user who picked Dark in the app's user menu: app pages follow it, public pages stay light.
 */

import { expect, waitFor } from 'storybook/test';
import { ThemeProvider } from './ThemeProvider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../primitives/card';

const STORAGE_KEY = 'storybook-theme-scope';
const APP_PATHS = ['/orgs', '/user', '/admin', '/staff'];

const meta = {
  title: 'components/ThemeProvider',
  component: ThemeProvider,
  parameters: {
    layout: 'centered',
    nextjs: { appDirectory: true },
  },
  beforeEach: () => {
    localStorage.setItem(STORAGE_KEY, 'dark');
    return () => localStorage.removeItem(STORAGE_KEY);
  },
  render: () => (
    <ThemeProvider storageKey={STORAGE_KEY} appPaths={APP_PATHS}>
      <Card className="w-80">
        <CardHeader>
          <CardTitle>Saved theme: Dark</CardTitle>
          <CardDescription>App pages follow it; public pages stay light.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">Account balances, statements…</CardContent>
      </Card>
    </ThemeProvider>
  ),
};

export default meta;

/**
 * USER JOURNEY STORY 1: Signed-in user on an app page sees their Dark choice
 */
export const AppPageFollowsTheme = {
  parameters: { nextjs: { appDirectory: true, navigation: { pathname: '/orgs/abc/accounts' } } },
  play: async () => {
    await waitFor(() => expect(document.documentElement.classList.contains('dark')).toBe(true));
  },
};

/**
 * USER JOURNEY STORY 2: Same user opens the marketing home page and it stays light
 */
export const PublicPageStaysLight = {
  parameters: { nextjs: { appDirectory: true, navigation: { pathname: '/pricing' } } },
  play: async () => {
    await waitFor(() => expect(document.documentElement.classList.contains('light')).toBe(true));
    await expect(document.documentElement.classList.contains('dark')).toBe(false);
    await expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');
  },
};
