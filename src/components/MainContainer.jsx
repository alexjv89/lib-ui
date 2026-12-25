// @ts-check
import React from 'react';
import { clsx } from 'clsx';

/**
 * The content area of every signed-in page, below `AppBreadcrumbs` and inside `AppLayout`.
 *
 * A flex column that takes the height that is left in the window and scrolls when its content is
 * taller. To make a table fill the page, give the table's parent `flex-1 min-h-0`: then the table
 * scrolls, and its header and pager stay in the window.
 * The outer space is padding and not margin, because a scroll box cuts the focus ring of a control
 * at its edge.
 * It is `relative`, so hidden `absolute` text in it scrolls with it and does not make the shell longer.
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
      className={clsx(
        "@container/main relative pt-2 pr-3 pb-2 pl-3 flex flex-col flex-1 min-h-0 overflow-y-auto scrollbar-auto-hide",
        className
      )}
    >
      {children}
    </div>
  );
}
