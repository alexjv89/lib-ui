// @ts-check
import React from 'react';
import { cn } from '../lib/utils';

/**
 * The content area of every signed-in page, below `AppBreadcrumbs` and inside `AppLayout`.
 *
 * A flex column that takes the height that is left in the window and scrolls when its content is
 * taller. To make a table fill the page, give the table's parent `flex-1 min-h-0`: then the table
 * scrolls, and its header and pager stay in the window.
 * The outer space is padding and not margin, because a scroll box cuts the focus ring of a control
 * at its edge.
 * It is `relative`, so hidden `absolute` text in it scrolls with it and does not make the shell longer.
 * It has no `min-h-0`: a scroll container can already be shorter than its content. A page that passes
 * `overflow-visible` or `overflow-clip` from `sm` up must add `min-h-0`.
 * It is a scroll container at every width. On phones, where the document scrolls, a sticky element
 * inside it needs `className="max-sm:overflow-y-visible"`.
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child elements to render
 * @param {string} [props.className] - Optional additional CSS classes
 * @returns {React.JSX.Element}
 */
export default function MainContainer({ children, className }) {
  return (
    <div
      data-slot="main-container"
      className={cn(
        "@container/main relative py-2 px-3 flex flex-col flex-1 overflow-y-auto scrollbar-auto-hide",
        className
      )}
    >
      {children}
    </div>
  );
}
