'use client'
import { usePathname } from 'next/navigation';
import { ThemeProvider as NextThemesProvider } from 'next-themes';
import { isUnderPath } from '../lib/paths';

/**
 * App-wide theme provider (Light / Dark / System). Toggles the `dark` class on `<html>`
 * and persists the choice in localStorage per origin, so self-hosted apps need no shared
 * cookie or backend. The root `<html>` must carry `suppressHydrationWarning`.
 *
 * The theme is a preference of the logged-in app. Pass `appPaths` (the routes the app's
 * middleware protects) and every other path (marketing, landing, docs) renders light, whatever
 * the user picked. It forces light with next-themes' `forcedTheme` rather than mounting the
 * provider only in the app's layouts: the pathname is known during SSR, so the inline script
 * applies light before first paint; the class is re-applied on client navigation both ways
 * (next-themes never removes it when a provider unmounts); and the stored choice isn't touched.
 * Without `appPaths` every path follows the theme.
 *
 * Any next-themes prop can be overridden, e.g. `forcedTheme="light"` as a kill-switch.
 *
 * @param {import('next-themes').ThemeProviderProps & { appPaths?: string[] }} props
 * @returns {React.JSX.Element}
 */
export function ThemeProvider({ children, appPaths, ...props }) {
  const pathname = usePathname() ?? '/';
  const follows_theme = !appPaths || isUnderPath(pathname, appPaths);

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
      themes={['light', 'dark']}
      forcedTheme={follows_theme ? undefined : 'light'}
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}
