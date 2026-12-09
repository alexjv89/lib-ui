// @ts-check
import React from 'react';
import { Ban } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../primitives/alert';
import { buttonVariants } from '../primitives/button';

/**
 * What an app shows in place of an org's pages when the org's admin has turned the app off in
 * Console. A refusal, not a failure: the neutral "unavailable" message (design-standards
 * `ui-patterns/notification-messaging` › Unavailable) with who can turn it on and a link there.
 * Links open Console in the same tab: the user is leaving a page they can't use.
 *
 * @param {Object} props
 * @param {string} props.appName - The app's name, e.g. "Ledger"
 * @param {string} props.orgName - The org's name
 * @param {string} props.consoleUrl - Console's origin, e.g. "https://console.finopsbricks.com"
 * @param {string} props.orgId - The org's id or slug in Console
 * @param {boolean} [props.isOrgAdmin=false] - Whether the user can switch the org's apps
 * @returns {React.JSX.Element}
 */
export default function AppNotEnabled({ appName, orgName, consoleUrl, orgId, isOrgAdmin = false }) {
  return (
    <div className="flex max-w-2xl flex-col items-start gap-3">
      <Alert>
        <Ban />
        <AlertTitle className="line-clamp-none">
          {appName} isn&apos;t turned on for {orgName}
        </AlertTitle>
        <AlertDescription>
          {isOrgAdmin ? 'You can turn it on in Console.' : 'Ask an org admin to turn it on in Console.'}
        </AlertDescription>
      </Alert>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <a href={`${consoleUrl}/orgs/${orgId}/settings/apps`} className={buttonVariants({ variant: 'outline' })}>
          {isOrgAdmin ? 'Turn it on in Console' : 'See apps in Console'}
        </a>
        <a
          href={`${consoleUrl}/orgs/${orgId}`}
          className="inline-flex min-h-9 items-center rounded-sm text-sm text-foreground underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          See this org&apos;s other apps
        </a>
      </div>
    </div>
  );
}
