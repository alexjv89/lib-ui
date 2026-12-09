'use client';

import React from 'react';
import { AppHeaderActionsSlot } from './AppHeaderActions';
import { ChevronLeft } from 'lucide-react';
import { SidebarTrigger } from '../primitives/sidebar';
import { Separator } from '../primitives/separator';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../primitives/breadcrumb';

/**
 * The breadcrumb bar at the top of every signed-in page: the sidebar trigger, then the trail. From
 * `sm` (640px) up the trail shows every level on one line: when it doesn't fit, the longest items are cut
 * short first (full text in `title`), and the actions keep their size. On phones a page below the top level shows one link back to
 * its parent instead (the page header names the current page), so a detail page has a way back up.
 * Inside an `AppHeaderActionsProvider`, the provider's actions sit at the right end of the bar.
 * @param {{ breadcrumbs?: Array<{ text: React.ReactNode, href?: string }> }} props - Top level first; the last item is the current page
 * @returns {React.JSX.Element}
 */
export default function AppBreadcrumbs({ breadcrumbs = [] }) {
  const parent = breadcrumbs.length > 1 ? breadcrumbs[breadcrumbs.length - 2] : null;
  return (
    <header className="sticky top-0 z-10 bg-background flex border-b h-12 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex min-w-0 items-center gap-2 px-4 flex-1">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
        <Breadcrumb className="min-w-0">
          {parent && (
            <BreadcrumbLink
              href={parent.href || "#"}
              data-testid="breadcrumb-parent"
              className="-ml-1 flex min-h-9 min-w-0 items-center gap-1 pr-1 text-sm text-muted-foreground sm:hidden"
            >
              <ChevronLeft className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate"><span className="sr-only">Back to </span>{parent.text}</span>
            </BreadcrumbLink>
          )}
          <BreadcrumbList className={`${parent ? "hidden " : ""}sm:grid sm:grid-flow-col sm:auto-cols-[minmax(0,max-content)]`}>
            {breadcrumbs.map((breadcrumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              const title = typeof breadcrumb.text === 'string' ? breadcrumb.text : undefined;

              if (isLast) {
                return (
                  <BreadcrumbItem key={index}>
                    <BreadcrumbPage title={title} className="sm:block sm:truncate">{breadcrumb.text}</BreadcrumbPage>
                  </BreadcrumbItem>
                );
              } else {
                return (
                  <React.Fragment key={index}>
                    <BreadcrumbItem className="hidden sm:block">
                      <BreadcrumbLink href={breadcrumb.href || "#"} title={title} className="block truncate">
                        {breadcrumb.text}
                      </BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden sm:block" />
                  </React.Fragment>
                );
              }
            })}
          </BreadcrumbList>
        </Breadcrumb>
        <AppHeaderActionsSlot />
      </div>
    </header>
  );
}
