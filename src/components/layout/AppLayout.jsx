'use client';

import { SidebarProvider, SidebarInset } from '@alexjv89/lib-ui';

/**
 * The signed-in app shell: the app's sidebar beside the page.
 *
 * From `sm` (640px) up the shell is as tall as the window and the document does not scroll: the
 * panes scroll. A page is `AppBreadcrumbs`, then `MainContainer`, which takes the height that is
 * left. A page without `MainContainer` scrolls in the inset, under the sticky breadcrumb bar.
 * Below `sm` the document scrolls, so iOS can collapse its toolbar.
 * @param {Object} props
 * @param {React.ReactNode} props.children - Main content
 * @param {React.ComponentType} props.sidebar - Sidebar component to render
 * @param {Object} [props.sidebarProps] - Props to pass to sidebar component
 * @returns {React.JSX.Element}
 */
export default function AppLayout({ children, sidebar: Sidebar, sidebarProps = {} }) {
  // Below `sm`, `clip` replaces `hidden` on both boxes: a hidden box is a scroll container, so the
  // breadcrumb bar would stick to it and not to the window.
  return (
    <SidebarProvider className="max-sm:overflow-clip sm:h-dvh">
      {Sidebar && <Sidebar {...sidebarProps} />}
      <SidebarInset className="max-sm:overflow-clip sm:overflow-y-auto scrollbar-auto-hide">
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
