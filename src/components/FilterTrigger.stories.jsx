/**
 * FilterTrigger Stories - User Journey Pattern
 *
 * The icon button of the filter panel. Each variant has a name that says what a click does and how
 * many filters are applied. How it works with the panel is in components/Filters/FoldFilterContainer.
 */
import { within, expect, fn } from 'storybook/test';
import { FilterTrigger } from './FilterTrigger';

const DESKTOP = { viewport: { value: 'desktop', isRotated: false } };
const PHONE = { viewport: { value: 'iphone13', isRotated: false } };

const meta = {
  title: 'components/FilterTrigger',
  component: FilterTrigger,
  args: { isOpen: false, onClick: fn(), applied_filters_count: 0 },
};

export default meta;

const button = (canvasElement, options) => within(canvasElement).getByRole('button', options);

/** When: the panel is folded and two filters are applied. Screen readers hear: Show filters, 2 applied. */
export const FoldedWithFilters = {
  globals: DESKTOP,
  args: { variant: 'collapsed', applied_filters_count: 2 },
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBe(1440);
    await expect(button(canvasElement, { name: 'Show filters, 2 applied', expanded: false })).toBeVisible();
  },
};

/** When: the panel is folded with no filter. Screen readers hear: Show filters. */
export const FoldedWithoutFilters = {
  globals: DESKTOP,
  args: { variant: 'collapsed' },
  play: async ({ canvasElement }) => expect(button(canvasElement, { name: 'Show filters', expanded: false })).toBeVisible(),
};

/** When: the panel is open. Screen readers hear: Hide filters, with the count that the button does not show. */
export const OpenWithOneFilter = {
  globals: DESKTOP,
  args: { variant: 'desktop', isOpen: true, applied_filters_count: 1 },
  play: async ({ canvasElement }) => expect(button(canvasElement, { name: 'Hide filters, 1 applied', expanded: true })).toBeVisible(),
};

/** When: the user is on a phone with filters applied. User sees: the same button, with the count on it. */
export const OnAPhoneWithFilters = {
  globals: PHONE,
  args: { variant: 'mobile', applied_filters_count: 2 },
  play: async ({ canvasElement }) => {
    const trigger = button(canvasElement, { name: 'Show filters, 2 applied', expanded: false });
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(within(trigger).getByText('2')).toBeVisible();
    const probe = document.createElement('i');
    probe.style.color = 'var(--primary)';
    canvasElement.append(probe);
    await expect(getComputedStyle(trigger).backgroundColor).toBe(getComputedStyle(probe).color);
    probe.remove();
  },
};
