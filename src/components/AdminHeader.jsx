'use client';

import React from 'react';
import { AppHeaderActionsSlot } from './AppHeaderActions';
import { SidebarTrigger, Separator, Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@alexjv89/lib-ui';

/**
 * Admin header with breadcrumbs - matches AppBreadcrumbs styling
 * Inside an `AppHeaderActionsProvider`, the provider's actions sit at the right end of the bar.
 * @param {Object} props
 * @param {Array<{href?: string, text: string}>} [props.breadcrumbs] - Breadcrumb items
 * @returns {React.JSX.Element}
 */
export default function AdminHeader({ breadcrumbs = [] }) {
  return (
    <header className="sticky top-0 z-10 bg-background flex border-b h-12 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex min-w-0 items-center gap-2 px-4 flex-1">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
        <Breadcrumb className="min-w-0">
          <BreadcrumbList className="sm:grid sm:grid-flow-col sm:auto-cols-[minmax(0,max-content)]">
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
