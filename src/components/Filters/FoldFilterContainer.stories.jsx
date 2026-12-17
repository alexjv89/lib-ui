/**
 * Filter panel Stories - User Journey Pattern
 *
 * A list with its filters: FoldFilterContainer, the form in FilterContainer and its FilterFields.
 * From `sm` the panel is a column that folds; below `sm` it is a dialog.
 */
import { within, expect, fn, userEvent, waitFor } from 'storybook/test';
import FoldFilterContainer from './FoldFilterContainer';
import FoldFilterContainerWithState from './FoldFilterContainerWithState';
import { FilterContainer } from './FilterContainer';
import { FilterField } from './FilterField';
import MainContainer from '../MainContainer';
import { Input } from '../../primitives/input';

const at = (value) => ({ viewport: { value, isRotated: false } });

const onSubmit = fn((event) => event.preventDefault());
const onReset = fn();
const onExpandedChange = fn();

const filters = (
  <FilterContainer onSubmit={onSubmit} onReset={onReset} onExpandedChange={onExpandedChange}>
    <FilterField label="Counterparty" htmlFor="third_party"><Input id="third_party" /></FilterField>
    <FilterField label="Date from" htmlFor="date_from" size="half"><Input id="date_from" type="date" /></FilterField>
    <FilterField label="Date to" htmlFor="date_to" size="half"><Input id="date_to" type="date" /></FilterField>
  </FilterContainer>
);

const list = (
  <ul data-testid="list" className="divide-y rounded-md border">
    {['Kumar & Rao Associates', 'Northwind Logistics', 'Sri Venkateswara Agro Industries and Cold Storage Private Limited']
      .map((name) => <li key={name} className="truncate px-3 py-2 text-sm">{name}</li>)}
  </ul>
);

const meta = {
  title: 'components/Filters/FoldFilterContainer',
  component: FoldFilterContainer,
  parameters: { layout: 'fullscreen' },
  args: {
    columnOne: filters,
    columnTwo: list,
    searchParams: {},
    filterKeys: ['third_party', 'date_from', 'date_to'],
    onToggleCollapse: fn(),
  },
  decorators: [(Story) => <div className="flex h-dvh flex-col"><MainContainer><Story /></MainContainer></div>],
};

export default meta;

const toggle = (canvasElement) => within(canvasElement).getByTestId('fold-filter-toggle');
const listLeft = (canvasElement) => within(canvasElement).getByTestId('list').getBoundingClientRect().left;

/**
 * When: the user opens a list on a desktop and fills in the filters.
 * User sees: the form beside the list. Each label names its input, and Apply and Reset work.
 */
export const FilteringOnDesktop = {
  globals: at('desktop'),
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(window.innerWidth).toBe(1440);
    await expect(listLeft(canvasElement)).toBeGreaterThan(333);
    const from = canvas.getByLabelText('Date from').getBoundingClientRect();
    const to = canvas.getByLabelText('Date to').getBoundingClientRect();
    await expect(from.top).toBe(to.top);

    await userEvent.type(canvas.getByLabelText('Counterparty'), 'Kumar');
    await userEvent.click(canvas.getByRole('button', { name: 'Apply filter' }));
    await expect(onSubmit).toHaveBeenCalled();
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(onReset).toHaveBeenCalled();
    await expect(args.onToggleCollapse).not.toHaveBeenCalled();
  },
};

/** When: the user closes the form's box. User sees: the box closes, and the app can remember it. */
export const ClosingTheForm = {
  globals: at('desktop'),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Filter' }));
    await waitFor(() => expect(canvas.queryByLabelText('Counterparty')).toBeNull());
    await expect(onExpandedChange).toHaveBeenLastCalledWith(false);
  },
};

/** When: the user folds the panel and unfolds it. User sees: the list gets the width, then the form again. */
export const FoldingThePanel = {
  globals: at('desktop'),
  play: async ({ canvasElement, args }) => {
    await userEvent.click(toggle(canvasElement));
    await waitFor(() => expect(listLeft(canvasElement)).toBeLessThan(90));
    await expect(args.onToggleCollapse).toHaveBeenLastCalledWith(true);
    await userEvent.click(toggle(canvasElement));
    await waitFor(() => expect(listLeft(canvasElement)).toBeGreaterThan(333));
    await expect(args.onToggleCollapse).toHaveBeenLastCalledWith(false);
  },
};

/** When: the list opens with two filters applied. User sees: the panel folds, with a 2 on its button. */
export const AfterApplyingFilters = {
  globals: at('desktop'),
  args: { searchParams: { third_party: 'Kumar', date_from: '2026-04-01', sort_by: 'date' } },
  play: async ({ canvasElement, args }) => {
    await expect(args.onToggleCollapse).not.toHaveBeenCalled();
    await waitFor(() => expect(args.onToggleCollapse).toHaveBeenCalledWith(true), { timeout: 2000 });
    const count = within(toggle(canvasElement)).getByText('2');
    await waitFor(() => expect(listLeft(canvasElement)).toBeLessThan(90));
    // The count sits on the corner of the button: the rail must not cut it.
    const rail = toggle(canvasElement).parentElement.parentElement;
    await expect(getComputedStyle(rail).overflowX).toBe('visible');
    await expect(count).toBeVisible();
  },
};

const clearCookie = () => { document.cookie = 'sidebar_collapsed=; path=/; max-age=0'; };

/** When: the user folded the panel last time. User sees: it opens folded, and unfolding is remembered too. */
export const RememberingTheFold = {
  globals: at('desktop'),
  args: { initialIsCollapsed: true },
  render: (args) => <FoldFilterContainerWithState {...args} />,
  play: async ({ canvasElement }) => {
    clearCookie();
    await expect(listLeft(canvasElement)).toBeLessThan(90);
    await userEvent.click(toggle(canvasElement));
    await expect(document.cookie).toContain('sidebar_collapsed=false');
    await userEvent.click(toggle(canvasElement));
    await expect(document.cookie).toContain('sidebar_collapsed=true');
    clearCookie();
  },
};

/** The floating button opens the form in a dialog; Done closes it and gives the focus back. */
const expectDialog = async (canvasElement) => {
  await waitFor(() => expect(within(canvasElement).queryByLabelText('Counterparty')).toBeNull());
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  await userEvent.click(toggle(canvasElement));
  const dialog = await within(document.body).findByRole('dialog', { name: 'Filter' });
  // The dialog fades in, so its content is not visible in the first frames.
  await waitFor(() => expect(within(dialog).getByLabelText('Counterparty')).toBeVisible());
  // The dialog has the title: the form's own box would repeat it.
  await expect(within(dialog).queryByRole('button', { name: 'Filter' })).toBeNull();
  await userEvent.click(within(dialog).getByRole('button', { name: 'Done' }));
  await waitFor(() => expect(within(document.body).queryByRole('dialog')).toBeNull());
  await waitFor(() => expect(toggle(canvasElement)).toHaveFocus());
};

/** When: the user filters on a phone. User sees: a floating button with the count, then a dialog. */
export const FilteringOnAPhone = {
  globals: at('iphone13'),
  args: { searchParams: { third_party: 'Kumar' } },
  play: async ({ canvasElement, args }) => {
    await waitFor(() => expect(getComputedStyle(toggle(canvasElement)).position).toBe('fixed'));
    await expect(within(toggle(canvasElement)).getByText('1')).toBeVisible();
    await expectDialog(canvasElement);
    await expect(args.onToggleCollapse).not.toHaveBeenCalled();
  },
};

/** When: the window is 639 wide. User sees: the phone layout, as everywhere else below `sm`. */
export const JustBelowSm = {
  globals: at('below_sm'),
  play: async ({ canvasElement }) => expectDialog(canvasElement),
};

/** When: the window is 640 wide. User sees: the panel beside the list. */
export const AtSm = {
  globals: at('at_sm'),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByLabelText('Counterparty')).toBeVisible();
    await expect(listLeft(canvasElement)).toBeGreaterThan(333);
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
};
