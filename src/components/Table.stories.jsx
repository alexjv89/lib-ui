/**
 * Table Stories - User Journey Pattern
 */

import Table from './Table';
import { expect, within } from 'storybook/test';
import {
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '../primitives/table';

const meta = {
  title: 'components/Table',
  component: Table,
  parameters: {
    layout: 'padded',
  },
  argTypes: {
    type: {
      control: 'select',
      options: ['topHeader', 'sideHeader'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    variant: {
      control: 'select',
      options: ['soft', 'outlined', 'plain'],
    },
    borderAxis: {
      control: 'select',
      options: [undefined, 'none', 'x', 'xBetween', 'y', 'yBetween', 'both', 'bothBetween'],
    },
  },
};

export default meta;

const SampleTableContent = () => (
  <>
    <TableHeader>
      <TableRow>
        <TableHead>Transaction</TableHead>
        <TableHead>Date</TableHead>
        <TableHead>Category</TableHead>
        <TableHead>Amount</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow>
        <TableCell>Amazon Purchase</TableCell>
        <TableCell>2024-01-15</TableCell>
        <TableCell>Shopping</TableCell>
        <TableCell>$125.99</TableCell>
      </TableRow>
      <TableRow>
        <TableCell>Salary Deposit</TableCell>
        <TableCell>2024-01-01</TableCell>
        <TableCell>Income</TableCell>
        <TableCell>$5,000.00</TableCell>
      </TableRow>
      <TableRow>
        <TableCell>Grocery Store</TableCell>
        <TableCell>2024-01-10</TableCell>
        <TableCell>Food</TableCell>
        <TableCell>$89.45</TableCell>
      </TableRow>
    </TableBody>
  </>
);

/**
 * USER JOURNEY STORY 1: Displaying Transaction Data
 */
export const DisplayingTransactionData = {
  args: {
    type: 'topHeader',
    size: 'sm',
    variant: 'soft',
  },
  render: (args) => (
    <Table {...args}>
      <SampleTableContent />
    </Table>
  ),
};

/**
 * USER JOURNEY STORY 2: Showing Account Details
 */
export const ShowingAccountDetails = {
  args: {
    type: 'sideHeader',
    size: 'sm',
    variant: 'soft',
  },
  render: (args) => (
    <Table {...args}>
      <TableBody>
        <TableRow>
          <TableCell>Account Type</TableCell>
          <TableCell>Checking</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Bank</TableCell>
          <TableCell>Chase Bank</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Balance</TableCell>
          <TableCell>$2,450.75</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Status</TableCell>
          <TableCell>Active</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
};

/**
 * In dark mode the side-header cells are a muted fill and the table body is
 * the card colour, so the token text on them stays readable.
 */
export const ShowingAccountDetailsInDark = {
  args: { type: 'sideHeader', size: 'md', variant: 'plain' },
  globals: { theme: 'dark' },
  render: ShowingAccountDetails.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const header_cell = canvas.getByText('Account Type');
    const table = canvasElement.querySelector('table');
    await expect(getComputedStyle(header_cell).backgroundColor).not.toBe('rgb(249, 250, 251)');
    await expect(getComputedStyle(table).backgroundColor).not.toBe('rgb(255, 255, 255)');
  },
};

/**
 * USER JOURNEY STORY 3: Developer Interactive
 */
export const DeveloperInteractive = {
  args: {
    type: 'topHeader',
    size: 'sm',
    variant: 'soft',
  },
  render: (args) => (
    <Table {...args}>
      <SampleTableContent />
    </Table>
  ),
};

/** A class on a cell replaces the size of the table; the other cells keep it. */
export const CellClassesWin = {
  render: () => (
    <div className="space-y-4">
      {['sm', 'md', 'lg'].map((size) => (
        <Table key={size} size={size} data-testid={size}>
          <TableHeader>
            <TableRow>
              <TableHead>Account</TableHead>
              <TableHead className="px-10 text-lg">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Office rent</TableCell>
              <TableCell className="px-10 text-lg">45,000.00</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const look = (cell) => {
      const style = getComputedStyle(cell);
      return `${style.fontSize} ${style.paddingLeft}`;
    };
    for (const [size, expected] of [['sm', '12px 12px'], ['md', '14px 12px'], ['lg', '16px 16px']]) {
      const [head, body] = canvas.getByTestId(size).rows;
      await expect(look(body.cells[0])).toBe(expected);
      await expect(look(head.cells[1])).toBe('18px 40px');
      await expect(look(body.cells[1])).toBe('18px 40px');
    }
  },
};

/** The header stays in view while the table scrolls in a box with a height limit. */
export const StickyHeader = {
  render: () => (
    <Table size="md" containerClassName="max-h-48">
      <TableHeader className="sticky top-0 z-10 bg-background">
        <TableRow>
          <TableHead>Account</TableHead>
          <TableHead>Entries</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: 30 }, (_, i) => (
          <TableRow key={i}>
            <TableCell>Account {i + 1}</TableCell>
            <TableCell>{i}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
  play: async ({ canvasElement }) => {
    const table = canvasElement.querySelector('table');
    const box = table.parentElement;
    box.scrollTop = 300;
    await expect(box.scrollTop).toBe(300);
    const offset = table.tHead.getBoundingClientRect().top - box.getBoundingClientRect().top;
    await expect(Math.round(offset)).toBe(box.clientTop);
  },
};

/** What each value of `borderAxis` draws. The first is a table without the prop. */
const BORDER_AXES = [
  [undefined, 'Lines between rows, in a frame. The default.'],
  ['both', 'A full grid, with all the outer edges.'],
  ['bothBetween', 'A grid without outer edges.'],
  ['x', 'Lines between rows, and the top and bottom edges.'],
  ['xBetween', 'Lines between rows only.'],
  ['y', 'Lines between columns, and the left and right edges.'],
  ['yBetween', 'Lines between columns only.'],
  ['none', 'No lines.'],
];

const TrialBalanceContent = () => (
  <>
    <TableHeader>
      <TableRow>
        <TableHead>Account</TableHead>
        <TableHead className="text-right">Debit</TableHead>
        <TableHead className="text-right">Credit</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow>
        <TableCell>Office rent</TableCell>
        <TableCell className="text-right tabular-nums">45,000.00</TableCell>
        <TableCell />
      </TableRow>
      <TableRow>
        <TableCell>Bank account</TableCell>
        <TableCell />
        <TableCell className="text-right tabular-nums">45,000.00</TableCell>
      </TableRow>
    </TableBody>
    <TableFooter>
      <TableRow>
        <TableCell>Total</TableCell>
        <TableCell className="text-right tabular-nums">45,000.00</TableCell>
        <TableCell className="text-right tabular-nums">45,000.00</TableCell>
      </TableRow>
    </TableFooter>
  </>
);

/** Every value of `borderAxis` on the same table, with what it draws. */
export const BorderAxis = {
  globals: { viewport: { value: 'laptop' } },
  render: () => (
    <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
      {BORDER_AXES.map(([axis, draws]) => (
        <div key={String(axis)}>
          <p className="font-mono text-xs font-semibold">{axis ? `<Table borderAxis="${axis}">` : '<Table>'}</p>
          <p className="mb-2 text-xs text-muted-foreground">{draws}</p>
          <Table size="md" variant="plain" borderAxis={axis} data-testid={String(axis)}>
            <TrialBalanceContent />
          </Table>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const drawn = (el, side) => parseFloat(getComputedStyle(el)[`border${side}Width`]) > 0;
    for (const [axis] of BORDER_AXES) {
      const name = String(axis);
      const table = canvas.getByTestId(name);
      const box = table.parentElement;
      const rows = !axis || /^(x|both)/.test(axis);
      const columns = /^(y|both)/.test(name);
      await expect([name, 'rows', drawn(table.tHead.rows[0], 'Bottom'), drawn(table.tBodies[0].rows[0], 'Bottom'), drawn(table.tFoot, 'Top')])
        .toEqual([name, 'rows', rows, rows, rows]);
      await expect([name, 'columns', ...[...table.rows].map((row) => drawn(row.cells[1], 'Left'))])
        .toEqual([name, 'columns', ...[...table.rows].map(() => columns)]);
      const top_edge = !axis || axis === 'x' || axis === 'both';
      const side_edge = !axis || axis === 'y' || axis === 'both';
      await expect([name, 'edges', drawn(box, 'Top'), drawn(box, 'Bottom'), drawn(box, 'Left'), drawn(box, 'Right')])
        .toEqual([name, 'edges', top_edge, top_edge, side_edge, side_edge]);
    }
  },
};

/** Pick a value of `borderAxis`, and the size and variant, in the Controls panel. */
export const BorderAxisPlayground = {
  args: { borderAxis: 'both', size: 'md', variant: 'plain' },
  render: (args) => (
    <Table {...args}>
      <TrialBalanceContent />
    </Table>
  ),
};

/** The column line goes on beside a cell that spans rows, and not on the outer edge. */
export const BorderAxisWithMergedCells = {
  render: () => (
    <Table size="md" borderAxis="bothBetween">
      <TableHeader>
        <TableRow>
          <TableHead rowSpan={2}>Account</TableHead>
          <TableHead colSpan={2}>December</TableHead>
        </TableRow>
        <TableRow>
          <TableHead>Debit</TableHead>
          <TableHead>Credit</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell rowSpan={2}>Office rent</TableCell>
          <TableCell>45,000.00</TableCell>
          <TableCell rowSpan={2}>0.00</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>2,500.00</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const right = (text) => parseFloat(getComputedStyle(canvas.getByText(text)).borderRightWidth);
    await expect(right('Account')).toBeGreaterThan(0);
    await expect(right('Office rent')).toBeGreaterThan(0);
    await expect(right('0.00')).toBe(0);
  },
};
