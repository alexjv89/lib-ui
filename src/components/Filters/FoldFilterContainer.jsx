// @ts-check
'use client';
import { useEffect, useRef, useState } from 'react';
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from '../../primitives/dialog';
import { useIsMobile } from '../../hooks/use-mobile';
import { cn } from '../../lib/utils';
import { FilterTrigger } from '../FilterTrigger';
import { FilterDialogContext } from './FilterContainer';

/**
 * A list with its filters. From `sm` (640px) up the filter panel is a column on the left that folds
 * to a 48px rail; below `sm` a floating button opens it as a dialog. The button shows how many
 * filters are applied, and the panel folds by itself shortly after new filters are applied.
 *
 * Put it in `MainContainer`. From `sm` up it takes the height that is left, and each column
 * scrolls on its own. A list that fills its column keeps its header and pager in the window:
 * `columnTwo={<div className="flex h-full flex-col gap-2">…<div className="min-h-0 flex-1"><DataTable /></div></div>}`.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.columnOne - Filter panel content
 * @param {React.ReactNode} props.columnTwo - The list
 * @param {Object} [props.searchParams={}] - The URL's search parameters
 * @param {string[]} [props.filterKeys=[]] - The search parameters that count as an applied filter
 * @param {string} [props.title='Filter'] - Title of the phone dialog
 * @param {boolean} [props.initialIsCollapsed=false] - Whether the panel starts folded
 * @param {(collapsed: boolean) => void} [props.onToggleCollapse] - Called when the panel folds or unfolds
 * @returns {React.JSX.Element}
 */
export default function FoldFilterContainer({
  columnOne,
  columnTwo,
  searchParams = {},
  filterKeys = [],
  title = 'Filter',
  initialIsCollapsed = false,
  onToggleCollapse,
}) {
  const [is_desktop_open, setIsDesktopOpen] = useState(!initialIsCollapsed);
  const [is_mobile_open, setIsMobileOpen] = useState(false);
  const is_mobile = useIsMobile();
  const previous_filters_count = useRef(0);
  const mobile_trigger = useRef(/** @type {HTMLElement | null} */ (null));

  const applied_filters_count = filterKeys.filter((key) => searchParams[key]).length;

  // Fold the panel after new filters are applied, so that the results get the full width.
  useEffect(() => {
    if (!is_mobile && is_desktop_open && applied_filters_count > previous_filters_count.current) {
      const timeout = setTimeout(() => {
        setIsDesktopOpen(false);
        onToggleCollapse?.(true);
      }, 800); // long enough to see the results load
      return () => clearTimeout(timeout);
    }
    previous_filters_count.current = applied_filters_count;
  }, [applied_filters_count, is_mobile, is_desktop_open, onToggleCollapse]);

  const toggleDesktop = () => {
    setIsDesktopOpen(!is_desktop_open);
    onToggleCollapse?.(is_desktop_open);
  };

  /** @param {{ currentTarget: HTMLElement }} event */
  const openDialog = (event) => {
    mobile_trigger.current = event.currentTarget;
    setIsMobileOpen(true);
  };
  // The dialog has no DialogTrigger, so it does not know which button to give the focus back to.
  /** @param {Event} event */
  const returnFocus = (event) => {
    event.preventDefault();
    mobile_trigger.current?.focus();
  };

  if (is_mobile) {
    return (
      <>
        <FilterTrigger
          variant="mobile"
          isOpen={is_mobile_open}
          onClick={openDialog}
          applied_filters_count={applied_filters_count}
          className="bottom-[calc(1.5rem+env(safe-area-inset-bottom))]"
        />

        <Dialog open={is_mobile_open} onOpenChange={setIsMobileOpen}>
          <DialogContent
            className="h-[90dvh] flex flex-col p-0"
            showCloseButton={false}
            aria-describedby={undefined}
            onCloseAutoFocus={returnFocus}
          >
            <DialogHeader className="flex-row items-center justify-between p-4 pb-2 border-b">
              <DialogTitle>{title}</DialogTitle>
              <DialogClose className="min-h-6 rounded-sm text-sm font-semibold opacity-70 hover:opacity-100">Done</DialogClose>
            </DialogHeader>
            <div className="flex-1 overflow-y-auto p-4">
              <FilterDialogContext.Provider value={true}>{columnOne}</FilterDialogContext.Provider>
            </div>
          </DialogContent>
        </Dialog>

        {/* pb-20 keeps the floating button off the last row and the pager. */}
        <div className="w-full pt-2 pb-20">{columnTwo}</div>
      </>
    );
  }

  return (
    <div className="flex gap-4 pt-2 w-full flex-1 min-h-0">
      <div
        className={cn(
          'flex-shrink-0 transition-all duration-300 ease-in-out',
          // Folded, the count sits on the corner of the button: a scroll box would cut it.
          is_desktop_open ? 'w-[333px] min-w-[333px] overflow-y-auto scrollbar-auto-hide' : 'w-12 min-w-12',
        )}
      >
        {is_desktop_open ? (
          <div className="flex flex-col gap-4">
            {columnOne}
            <FilterTrigger
              variant="desktop"
              isOpen={is_desktop_open}
              onClick={toggleDesktop}
              applied_filters_count={applied_filters_count}
            />
          </div>
        ) : (
          <FilterTrigger
            variant="collapsed"
            isOpen={is_desktop_open}
            onClick={toggleDesktop}
            applied_filters_count={applied_filters_count}
          />
        )}
      </div>

      <div className="@container/filtered flex-1 min-w-0 overflow-y-auto scrollbar-auto-hide">{columnTwo}</div>
    </div>
  );
}
