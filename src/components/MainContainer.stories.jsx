/**
 * MainContainer Stories - User Journey Pattern
 *
 * The content area of a page. How it fills the window inside the shell is in
 * components/layout/AppLayout; these stories check its own space and its focus rings.
 */
import { within, expect, userEvent } from 'storybook/test';
import MainContainer from './MainContainer';
import PageHeader from './PageHeader';
import { Button } from '../primitives/button';

const DESKTOP = { viewport: { value: 'desktop', isRotated: false } };
const PHONE = { viewport: { value: 'iphone13', isRotated: false } };

const meta = {
  title: 'components/MainContainer',
  component: MainContainer,
  parameters: { layout: 'fullscreen' },
  args: { children: <PageHeader header="Statements" RightButtons={<Button variant="outline">Upload</Button>} /> },
  decorators: [(Story) => <div className="flex h-64 flex-col border-b"><Story /></div>],
};

export default meta;

/** The space between the container's parent and its first child: left and top, in pixels. */
const spaceOf = (canvasElement) => {
  const main = canvasElement.querySelector('[data-slot="main-container"]');
  const outer = main.parentElement.getBoundingClientRect();
  const inner = main.firstElementChild.getBoundingClientRect();
  return { left: inner.left - outer.left, right: outer.right - inner.right, top: inner.top - outer.top };
};

const expectWholeFocusRing = async (canvasElement) => {
  await userEvent.tab();
  const button = within(canvasElement).getByRole('button', { name: 'Upload' });
  await expect(button).toHaveFocus();
  const control = button.getBoundingClientRect();
  const main = canvasElement.querySelector('[data-slot="main-container"]').getBoundingClientRect();
  await expect(main.right - control.right).toBeGreaterThanOrEqual(3); // the ring is 3px
  await expect(control.top - main.top).toBeGreaterThanOrEqual(3);
};

/** When: the user tabs to an action at the edge of a page. User sees: the whole focus ring. */
export const FocusingAnActionAtTheEdge = {
  globals: DESKTOP,
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBe(1440);
    await expect(spaceOf(canvasElement)).toEqual({ left: 12, right: 12, top: 8 });
    await expectWholeFocusRing(canvasElement);
  },
};

/** When: the same page on a phone. User sees: the same space at the edges. */
export const OnAPhone = {
  globals: PHONE,
  play: async ({ canvasElement }) => {
    await expect(spaceOf(canvasElement)).toEqual({ left: 12, right: 12, top: 8 });
    await expectWholeFocusRing(canvasElement);
  },
};

/** When: an app still changes the space with a margin class. User sees: that margin, not the sum. */
export const WithAMarginFromTheApp = {
  globals: DESKTOP,
  args: { className: 'm-4' },
  play: async ({ canvasElement }) => expect(spaceOf(canvasElement)).toEqual({ left: 16, right: 16, top: 16 }),
};

/** When: an app changes one side. User sees: the other sides keep their space. */
export const WithOneSideFromTheApp = {
  globals: DESKTOP,
  args: { className: 'mt-6 overflow-hidden' },
  play: async ({ canvasElement }) => expect(spaceOf(canvasElement)).toEqual({ left: 12, right: 12, top: 24 }),
};

/** When: an app takes the space away for a map or a canvas. User sees: content up to the edges. */
export const WithoutSpace = {
  globals: DESKTOP,
  args: { className: 'p-0' },
  play: async ({ canvasElement }) => expect(spaceOf(canvasElement)).toEqual({ left: 0, right: 0, top: 0 }),
};
