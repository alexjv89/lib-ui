// @ts-check
import React from 'react';
import { Ban } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../primitives/alert';
import { buttonVariants } from '../primitives/button';

/**
 * What an app shows in place of an org's pages when the signed-in user holds no role for this app
 * in that org (`org.my_apps[slug]` missing). A refusal, not a failure: the neutral "unavailable"
 * message (design-standards `ui-patterns/notification-messaging` › Unavailable) with who can give
 * access, and a link to the org's page in Console, which lists the apps the user can open. The
 * members page isn't linked: a user without access can't change anything there. No admin variant:
 * an org admin opens every app. Same tab: the user is leaving a page they can't use.
 *
 * @param {Object} props
 * @param {string} props.appName - The app's name, e.g. "Ledger"
 * @param {string} props.orgName - The org's name
 * @param {string} props.consoleUrl - Console's origin, e.g. "https://console.finopsbricks.com"
 * @param {string} props.orgId - The org's id or slug in Console
 * @returns {React.JSX.Element}
 */
export default function NoAppAccess({ appName, orgName, consoleUrl, orgId }) {
  return (
    <div className="flex max-w-2xl flex-col items-start gap-3">
      <Alert>
        <Ban />
        <AlertTitle className="line-clamp-none">
          You don&apos;t have access to {appName} in {orgName}
        </AlertTitle>
        <AlertDescription>
          Ask an org admin or a {appName} admin to give you access.
        </AlertDescription>
      </Alert>
      <a href={`${consoleUrl}/orgs/${orgId}`} className={buttonVariants({ variant: 'outline' })}>
        See your apps in Console
      </a>
    </div>
  );
}
