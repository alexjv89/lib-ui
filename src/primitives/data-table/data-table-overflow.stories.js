/**
 * DataTable overflow stories - User Journey Pattern
 *
 * A table whose columns fit must not scroll sideways. Every resizable column
 * has a handle whose hit area straddles its right border; on the last column
 * that used to stick 4 px out of the scroll box, so a table that fitted got a
 * grey scrollbar and a 4 px scroll on every desktop width. These stories keep
 * that fixed, and keep real sideways scrolling working when columns don't fit.
 */

import { expect, userEvent, within } from 'storybook/test';
import { DataTable } from './data-table';

// Widths the bug was measured at (the Orchestrator's Lines and Stations pages).
const WIDTH_VIEWPORTS = {
  w1440: { name: '1440', styles: { width: '1440px', height: '900px' }, type: 'desktop' },
  w1280: { name: '1280', styles: { width: '1280px', height: '900px' }, type: 'desktop' },
  w1024: { name: '1024', styles: { width: '1024px', height: '900px' }, type: 'desktop' },
  w744: { name: '744', styles: { width: '744px', height: '900px' }, type: 'tablet' },
};

// Shaped like the Orchestrator's lines table: a few short columns, resizing
// left at its default (on), table-layout auto.
const fitting_columns = [
  { accessorKey: 'code', header: 'Code' },
  { accessorKey: 'name', header: 'Line' },
  { accessorKey: 'location', header: 'Location' },
  { accessorKey: 'last_run', header: 'Last run' },
  { accessorKey: 'status', header: 'Status' },
];

const fitting_rows = [
  { id: 1, code: 'JB', name: 'Job board intake', location: 'alex-linux-pc', last_run: '2 min ago', status: 'Running' },
  { id: 2, code: 'BK-SR', name: 'Bank statement reconciliation', location: 'ae-lp-3643', last_run: '1 h ago', status: 'Idle' },
  { id: 3, code: 'AR', name: 'Accounts receivable', location: 'alex-linux-pc', last_run: 'Yesterday', status: 'Failed' },
];

// Ten wide, unbreakable columns: more than 744 px of content.
const wide_columns = Array.from({ length: 10 }, (_, i) => ({
  accessorKey: `c${i}`,
  header: `Column ${i + 1}`,
}));

const wide_rows = [0, 1, 2].map((r) => Object.fromEntries([
  ['id', r],
  ...wide_columns.map((c) => [c.accessorKey, `NEFT-${r}${c.accessorKey}-REFERENCE`]),
]));

/** The DataTable's scroll box: the element that holds the table. */
function scrollBox(canvasElement) {
  return canvasElement.querySelector('table').parentElement;
}

/**
 * @param {string} viewport
 */
function fitsAt(viewport) {
  return {
    globals: { viewport: { value: viewport, isRotated: false } },
    args: { columns: fitting_columns, data: fitting_rows, hidePagination: true },
    play: async ({ canvasElement, step }) => {
      await step('Every column has a resize handle, the last one too', async () => {
        const handle = within(canvasElement).getByRole('separator', { name: 'Resize status column' });
        await expect(handle).toBeInTheDocument();
      });
      await step('The scroll box does not scroll sideways', async () => {
        const box = scrollBox(canvasElement);
        await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
      });
    },
  };
}

const meta = {
  title: 'primitives/data-table/DataTable/Overflow',
  component: DataTable,
  parameters: {
    layout: 'padded',
    viewport: { options: WIDTH_VIEWPORTS },
  },
};

export default meta;

/**
 * USER JOURNEY STORY: Columns Fit, No Sideways Scroll
 *
 * When: A list page's table has room for every column (Lines, Stations).
 * User sees: The table and nothing else: no scrollbar along its bottom edge.
 * Tests: the scroll box's scrollWidth is at most its clientWidth.
 */
export const ColumnsFitAt1440 = fitsAt('w1440');
export const ColumnsFitAt1280 = fitsAt('w1280');
export const ColumnsFitAt1024 = fitsAt('w1024');
export const ColumnsFitAt744 = fitsAt('w744');

/**
 * USER JOURNEY STORY: Too Many Columns Still Scroll
 *
 * When: The columns are wider than the room the table has.
 * User sees: The table scrolls sideways inside its border; the page doesn't.
 * Tests: the scroll box's scrollWidth is larger than its clientWidth.
 */
export const TooWideStillScrolls = {
  globals: { viewport: { value: 'w744', isRotated: false } },
  args: { columns: wide_columns, data: wide_rows, hidePagination: true },
  play: async ({ canvasElement }) => {
    const box = scrollBox(canvasElement);
    await expect(box.scrollWidth).toBeGreaterThan(box.clientWidth);
  },
};

/**
 * USER JOURNEY STORY: Resize The Last Column
 *
 * When: A user widens or auto-fits the last column.
 * User sees: The handle at its right edge still works by keyboard and by
 *            double-click, now that it sits inside the cell.
 * Tests: ArrowRight widens the Status column; double-click auto-fits it.
 */
export const ResizeTheLastColumn = {
  globals: { viewport: { value: 'w1024', isRotated: false } },
  args: {
    columns: fitting_columns,
    data: fitting_rows,
    hidePagination: true,
    tableLayout: 'fixed',
    columnResizeMode: 'onChange',
  },
  play: async ({ canvasElement, step }) => {
    const handle = within(canvasElement).getByRole('separator', { name: 'Resize status column' });
    const header = canvasElement.querySelector('th[data-col-id="status"]');

    await step('The handle sits inside the last header cell', async () => {
      const handle_box = handle.getBoundingClientRect();
      const header_box = header.getBoundingClientRect();
      await expect(handle_box.right).toBeLessThanOrEqual(header_box.right);
    });

    await step('Arrow key widens the last column', async () => {
      handle.focus();
      const before = header.getBoundingClientRect().width;
      await userEvent.keyboard('{ArrowRight}');
      await expect(header.getBoundingClientRect().width).toBeGreaterThan(before);
    });

    await step('Double-click auto-fits the last column', async () => {
      const before = header.getBoundingClientRect().width;
      await userEvent.dblClick(handle);
      await expect(header.getBoundingClientRect().width).not.toBe(before);
    });
  },
};
