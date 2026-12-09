'use client';

import React from 'react';

const AppHeaderActionsContext = React.createContext(null);

/**
 * Puts actions (the app launcher, later the assistant button) at the right end of the top bar.
 * An app wraps its signed-in layout once; every `AppBreadcrumbs` and `AdminHeader` inside it then
 * renders `actions` after the breadcrumbs. Without a provider the bar has no actions slot.
 * @param {{ actions?: React.ReactNode, children?: React.ReactNode }} props
 * @returns {React.JSX.Element}
 */
export function AppHeaderActionsProvider({ actions, children }) {
  return (
    <AppHeaderActionsContext.Provider value={actions ?? null}>
      {children}
    </AppHeaderActionsContext.Provider>
  );
}

/**
 * The right end of the top bar: the provider's actions, or nothing without a provider.
 * @returns {React.JSX.Element | null}
 */
export function AppHeaderActionsSlot() {
  const actions = React.useContext(AppHeaderActionsContext);
  if (!actions) return null;
  return <div className="ml-auto flex shrink-0 items-center gap-1">{actions}</div>;
}
