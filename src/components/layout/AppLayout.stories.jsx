/**
 * AppLayout Stories - User Journey Pattern
 *
 * The full page frame, as an app puts it together: AppLayout with a sidebar, then AppBreadcrumbs and
 * MainContainer with a title, a filter panel and a server-paged table of 100 rows.
 * From `sm` (640px) the document never scrolls: the table does, and its header and pager stay in the
 * window. Below `sm` the document scrolls and the breadcrumb bar sticks.
 *
 * The "with its own lock" stories put the shell in an app that still has the CSS it needed before
 * AppLayout locked the window.
 */
import { within, expect, userEvent, waitFor } from 'storybook/test';
import { ArrowLeftRight, FileText, Landmark, Settings } from 'lucide-react';
import AppLayout from './AppLayout';
import AppBreadcrumbs from '../AppBreadcrumbs';
import MainContainer from '../MainContainer';
import NavItem from '../NavItem';
import PageHeader from '../PageHeader';
import StatsBarContainer from '../StatsBarContainer';
import { FilterContainer } from '../Filters/FilterContainer';
import { FilterField } from '../Filters/FilterField';
import FoldFilterContainer from '../Filters/FoldFilterContainer';
import { DataTable } from '../../primitives/data-table/data-table';
import { Button } from '../../primitives/button';
import { Input } from '../../primitives/input';
import { Sidebar, SidebarContent, SidebarGroup, SidebarMenu, SidebarRail } from '../../primitives/sidebar';

const PATHNAME = '/orgs/acme/transactions';

const NAV = [
  { title: 'Transactions', url: PATHNAME, icon: ArrowLeftRight, slug: 'transactions' },
  { title: 'Statements', url: '/orgs/acme/statements', icon: FileText, slug: 'statements' },
  { title: 'Accounts', url: '/orgs/acme/accounts', icon: Landmark, slug: 'accounts' },
  { title: 'Settings', url: '/orgs/acme/settings', icon: Settings, slug: 'settings' },
];

const COLUMNS = [
  { accessorKey: 'date', header: 'Date', size: 110 },
  { accessorKey: 'account', header: 'Account', size: 160 },
  { accessorKey: 'counterparty', header: 'Counterparty', size: 320 },
  { accessorKey: 'category', header: 'Category', size: 140 },
  { accessorKey: 'amount', header: 'Amount', size: 130, meta: { isNumeric: true, cellClassName: 'text-right tabular-nums' } },
];

const COUNTERPARTIES = [
  'Sri Venkateswara Agro Industries and Cold Storage Private Limited',
  'Kumar & Rao Associates',
  'Northwind Logistics',
  null,
];

const ROWS = Array.from({ length: 100 }, (_, i) => ({
  id: i + 1,
  date: `2026-${String(12 - Math.floor(i / 28)).padStart(2, '0')}-${String(28 - (i % 28)).padStart(2, '0')}`,
  account: i % 2 ? 'SBI 4720' : 'HDFC Common 2719',
  counterparty: COUNTERPARTIES[i % 4],
  category: i % 3 ? 'Contractor' : '',
  amount: ((i + 1) * 1234.5).toLocaleString('en-IN', { style: 'currency', currency: 'INR' }),
}));

function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {NAV.map((item) => <NavItem key={item.slug} item={item} pathname={PATHNAME} />)}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}

const breadcrumbs = (
  <AppBreadcrumbs
    breadcrumbs={[{ text: 'Orgs', href: '/orgs' }, { text: 'Acme Consulting', href: '/orgs/acme' }, { text: 'Transactions' }]}
  />
);

function ListPage() {
  return (
    <>
      {breadcrumbs}
      <MainContainer>
        <PageHeader header="Transactions" RightButtons={<Button variant="outline">Export</Button>} />
        <FoldFilterContainer
          columnOne={
            <FilterContainer onSubmit={(event) => event.preventDefault()} onReset={() => {}}>
              <FilterField label="Counterparty" htmlFor="counterparty"><Input id="counterparty" /></FilterField>
              <FilterField label="Amount from" htmlFor="amount_from" size="half"><Input id="amount_from" /></FilterField>
              <FilterField label="Amount to" htmlFor="amount_to" size="half"><Input id="amount_to" /></FilterField>
            </FilterContainer>
          }
          columnTwo={
            <div className="flex h-full flex-col gap-2">
              <StatsBarContainer items={[{ type: 'metric', label: 'Transactions', value: 4312 }]} />
              <div className="min-h-0 flex-1">
                <DataTable mode="server" columns={COLUMNS} data={ROWS} total={4312} pageSize={100} />
              </div>
            </div>
          }
        />
      </MainContainer>
    </>
  );
}

const paragraphs = Array.from({ length: 60 }, (_, i) => <p key={i}>Rule {i + 1}: match the narration, then set the category.</p>);

/** The lock of an app whose root layout has `body` at 100vh, and a `h-screen` box around the pages. */
function WithBodyLock({ children }) {
  return (
    <>
      <style>{'body { height: 100vh; overflow: hidden; }'}</style>
      <div className="h-screen flex flex-col overflow-hidden">{children}</div>
    </>
  );
}

/** The lock of an app that locks from `sm` up and lets the document scroll on phones. */
function WithResponsiveLock({ children }) {
  return (
    <>
      <style>{`
        @media (min-width: 640px) { html, body { overflow: hidden; height: 100%; } }
        @media (max-width: 639px) { [data-slot="sidebar-wrapper"], [data-slot="sidebar-inset"] { overflow: clip; } }
      `}</style>
      <div className="min-h-dvh flex flex-col pb-[env(safe-area-inset-bottom)] sm:h-dvh sm:overflow-hidden sm:pb-0">{children}</div>
    </>
  );
}

const meta = {
  title: 'components/layout/AppLayout',
  component: AppLayout,
  parameters: { layout: 'fullscreen', nextjs: { navigation: { pathname: PATHNAME, query: {} } } },
  args: { sidebar: AppSidebar, children: <ListPage /> },
};

export default meta;

const at = (value) => ({ viewport: { value, isRotated: false } });

const bar = (canvasElement) => canvasElement.querySelector('header').getBoundingClientRect();
const pager = (canvasElement) => within(canvasElement).getByRole('navigation', { name: 'Pagination' });
const scrollBox = (canvasElement) => canvasElement.querySelector('table').parentElement;
const documentOverflow = () => document.documentElement.scrollHeight - window.innerHeight;

const expectNoSidewaysScroll = async (canvasElement) => {
  await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  const inset = canvasElement.querySelector('[data-slot="sidebar-inset"]');
  await expect(inset.scrollWidth).toBeLessThanOrEqual(inset.clientWidth);
};

/** The shell has the height of the window, and only the table scrolls. */
const expectTableFillsTheWindow = async (canvasElement) => {
  const table_box = scrollBox(canvasElement);
  await waitFor(() => expect(documentOverflow()).toBeLessThanOrEqual(0));
  await expect(canvasElement.querySelector('[data-slot="sidebar-wrapper"]').getBoundingClientRect().height).toBe(window.innerHeight);
  await expect(table_box.scrollHeight).toBeGreaterThan(table_box.clientHeight);

  // No box around the table scrolls too: that would move the header and the pager.
  for (let box = table_box.parentElement; box && box !== document.body; box = box.parentElement) {
    await expect(box.scrollHeight - box.clientHeight).toBeLessThanOrEqual(box === canvasElement ? 0 : 1);
  }

  table_box.scrollTop = table_box.scrollHeight;
  const box = table_box.getBoundingClientRect();
  const head = table_box.querySelector('thead').getBoundingClientRect();
  await expect(Math.abs(head.top - box.top)).toBeLessThanOrEqual(1);
  const last_row = table_box.querySelector('tbody tr:last-child').getBoundingClientRect();
  await expect(last_row.bottom).toBeLessThanOrEqual(box.bottom + 1);
  await expect(pager(canvasElement).getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
  await expect(bar(canvasElement).top).toBe(0);
  await expectNoSidewaysScroll(canvasElement);
};

/** The document scrolls to the pager, with the breadcrumb bar at the top of the window. */
const expectDocumentScrolls = async (canvasElement) => {
  await waitFor(() => expect(canvasElement.querySelector('[data-slot="sidebar-container"]')).toBeNull());
  await expect(documentOverflow()).toBeGreaterThan(1000);
  await expectNoSidewaysScroll(canvasElement);
  window.scrollTo(0, document.documentElement.scrollHeight);
  await waitFor(() => expect(window.scrollY).toBeGreaterThan(1000));
  await expect(bar(canvasElement).top).toBe(0);
  await expect(pager(canvasElement).getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
  window.scrollTo(0, 0);
};

/**
 * When: the user opens a long list on a desktop.
 * User sees: the table fills the window. The names of the columns and the pager stay in view.
 */
export const LongListOnDesktop = {
  globals: at('desktop'),
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBe(1440);
    await expectTableFillsTheWindow(canvasElement);
  },
};

/** When: the same list on a low laptop screen. User sees: the same frame, with fewer rows in view. */
export const LongListOnALowLaptop = {
  globals: at('laptop_720'),
  play: async ({ canvasElement }) => {
    await expect(window.innerHeight).toBe(720);
    await expectTableFillsTheWindow(canvasElement);
  },
};

/** When: the window is 640 wide, the narrowest desktop layout. User sees: the desktop frame. */
export const LongListAtSm = {
  globals: at('at_sm'),
  play: async ({ canvasElement }) => expectTableFillsTheWindow(canvasElement),
};

/** When: one pixel narrower. User sees: the phone frame, where the document scrolls. */
export const LongListJustBelowSm = {
  globals: at('below_sm'),
  play: async ({ canvasElement }) => expectDocumentScrolls(canvasElement),
};

/** When: the user opens the list on a phone. User sees: the page scrolls, and the bar stays at the top. */
export const LongListOnAPhone = {
  globals: at('iphone13'),
  play: async ({ canvasElement }) => {
    await expect(window.innerWidth).toBe(390);
    await expectDocumentScrolls(canvasElement);
  },
};

/**
 * When: the page is long text, not a table.
 * User sees: the text scrolls in MainContainer, and the bar stays.
 */
export const LongTextOnDesktop = {
  globals: at('desktop'),
  args: { children: <>{breadcrumbs}<MainContainer>{paragraphs}</MainContainer></> },
  play: async ({ canvasElement }) => {
    const main = canvasElement.querySelector('[data-slot="main-container"]');
    await expect(documentOverflow()).toBeLessThanOrEqual(0);
    await expect(main.scrollHeight).toBeGreaterThan(main.clientHeight);
    main.scrollTop = main.scrollHeight;
    await expect(within(main).getByText(/^Rule 60:/).getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
    await expect(bar(canvasElement).top).toBe(0);
  },
};

/**
 * When: a page of an older app has its own box and not MainContainer.
 * User sees: the whole page is still within reach, under the sticky bar.
 */
export const PageWithoutMainContainer = {
  globals: at('desktop'),
  args: { children: <>{breadcrumbs}<div className="p-4">{paragraphs}</div></> },
  play: async ({ canvasElement }) => {
    const inset = canvasElement.querySelector('[data-slot="sidebar-inset"]');
    await expect(documentOverflow()).toBeLessThanOrEqual(0);
    inset.scrollTop = inset.scrollHeight;
    await expect(inset.scrollTop).toBeGreaterThan(0);
    await expect(within(inset).getByText(/^Rule 60:/).getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
    await expect(bar(canvasElement).top).toBe(0);
  },
};

/** Each field has a hidden name, as Radix inputs and icon buttons do. The hidden text is `absolute`. */
const fieldsWithHiddenText = Array.from({ length: 40 }, (_, i) => (
  <p key={i}>Field {i + 1}<span className="sr-only">, required</span></p>
));

/** Only the boxes that are named scroll: hidden text in them does not make the shell longer. */
const expectShellDoesNotScroll = async (canvasElement) => {
  const inset = canvasElement.querySelector('[data-slot="sidebar-inset"]');
  await expect(inset.scrollHeight).toBeLessThanOrEqual(inset.clientHeight);
  await expect(documentOverflow()).toBeLessThanOrEqual(0);
};

/** When: a long form has hidden text below the window. User sees: the form scrolls, and not the whole page. */
export const HiddenTextInALongForm = {
  globals: at('laptop_720'),
  args: { children: <>{breadcrumbs}<MainContainer>{fieldsWithHiddenText}</MainContainer></> },
  play: async ({ canvasElement }) => {
    const main = canvasElement.querySelector('[data-slot="main-container"]');
    await expect(main.scrollHeight).toBeGreaterThan(main.clientHeight);
    await expectShellDoesNotScroll(canvasElement);
  },
};

/** When: the filters or the list have hidden text below the window. User sees: each column scrolls, and the title stays. */
export const HiddenTextBesideTheFilters = {
  globals: at('laptop_720'),
  args: {
    children: (
      <>
        {breadcrumbs}
        <MainContainer>
          <PageHeader header="Transactions" />
          <FoldFilterContainer
            columnOne={<div data-testid="filters">{fieldsWithHiddenText}</div>}
            columnTwo={<div data-testid="records">{fieldsWithHiddenText}</div>}
          />
        </MainContainer>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    for (const id of ['filters', 'records']) {
      // Only this column has content: each one must hold its own hidden text.
      const other = within(canvasElement).getByTestId(id === 'filters' ? 'records' : 'filters');
      other.style.display = 'none';
      const main = canvasElement.querySelector('[data-slot="main-container"]');
      await expect(main.scrollHeight).toBeLessThanOrEqual(main.clientHeight);
      await expectShellDoesNotScroll(canvasElement);
      other.style.display = '';
    }
  },
};

/** When: a low window has the filters folded. User sees: the rail fits, and the page does not scroll. */
export const FoldedFiltersInALowWindow = {
  globals: at('desktop'),
  decorators: [(Story) => <><style>{'[data-slot="sidebar-wrapper"] { height: 400px !important; min-height: 0 !important; }'}</style><Story /></>],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByTestId('fold-filter-toggle'));
    const main = canvasElement.querySelector('[data-slot="main-container"]');
    await expect(main.getBoundingClientRect().bottom).toBeLessThanOrEqual(400);
    await expect(main.scrollHeight).toBeLessThanOrEqual(main.clientHeight);
  },
};

/** When: a list has no filter panel. User sees: the table fills the window in the same way. */
export const ListWithoutFilters = {
  globals: at('desktop'),
  args: {
    children: (
      <>
        {breadcrumbs}
        <MainContainer>
          <PageHeader header="Transactions" />
          <div className="min-h-0 flex-1">
            <DataTable mode="server" columns={COLUMNS} data={ROWS} total={4312} pageSize={100} />
          </div>
        </MainContainer>
      </>
    ),
  },
  play: async ({ canvasElement }) => expectTableFillsTheWindow(canvasElement),
};

/** When: the same list on a phone. User sees: every row, and the document scrolls. */
export const ListWithoutFiltersOnAPhone = {
  globals: at('iphone13'),
  args: ListWithoutFilters.args,
  play: async ({ canvasElement }) => {
    await expectDocumentScrolls(canvasElement);
    await expect(scrollBox(canvasElement).scrollHeight).toBeLessThanOrEqual(scrollBox(canvasElement).clientHeight);
  },
};

/** When: the app still locks `body` at 100vh. User sees: the same frame as without that lock. */
export const InAnAppWithABodyLock = {
  globals: at('desktop'),
  decorators: [(Story) => <WithBodyLock><Story /></WithBodyLock>],
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(document.body).height).toBe('900px');
    await expectTableFillsTheWindow(canvasElement);
  },
};

/**
 * When: the same app on a phone, where its lock holds too.
 * User sees: what they saw before: MainContainer scrolls to the pager, and the bar stays.
 */
export const InAnAppWithABodyLockOnAPhone = {
  globals: at('iphone13'),
  decorators: InAnAppWithABodyLock.decorators,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(canvasElement.querySelector('[data-slot="sidebar-container"]')).toBeNull());
    const main = canvasElement.querySelector('[data-slot="main-container"]');
    await expect(documentOverflow()).toBeLessThanOrEqual(0);
    main.scrollTop = main.scrollHeight;
    await expect(pager(canvasElement).getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
    await expect(bar(canvasElement).top).toBe(0);
    await expectNoSidewaysScroll(canvasElement);
  },
};

/** When: the app has its own lock from `sm` up. User sees: the same frame as without that lock. */
export const InAnAppWithAResponsiveLock = {
  globals: at('desktop'),
  decorators: [(Story) => <WithResponsiveLock><Story /></WithResponsiveLock>],
  play: async ({ canvasElement }) => expectTableFillsTheWindow(canvasElement),
};

/** When: the same app on a phone. User sees: the document scrolls, as without that lock. */
export const InAnAppWithAResponsiveLockOnAPhone = {
  globals: at('iphone13'),
  decorators: InAnAppWithAResponsiveLock.decorators,
  play: async ({ canvasElement }) => expectDocumentScrolls(canvasElement),
};

/** When: the user folds the filter panel. User sees: the table takes the width and still fills the window. */
export const FoldingTheFilters = {
  globals: at('desktop'),
  play: async ({ canvasElement }) => {
    const before = scrollBox(canvasElement).getBoundingClientRect().width;
    await userEvent.click(within(canvasElement).getByTestId('fold-filter-toggle'));
    await waitFor(() => expect(scrollBox(canvasElement).getBoundingClientRect().width).toBeGreaterThan(before + 280));
    await expectTableFillsTheWindow(canvasElement);
  },
};

/** When: the user picks the dark theme. User sees: thin light scrollbars, not the browser's own. */
export const LongListInDarkMode = {
  globals: { ...at('desktop'), theme: 'dark' },
  play: async ({ canvasElement }) => {
    const style = getComputedStyle(scrollBox(canvasElement));
    await expect(style.scrollbarWidth).toBe('thin');
    const probe = document.createElement('i');
    probe.style.color = 'color-mix(in oklab, var(--foreground) 20%, transparent)';
    canvasElement.append(probe);
    await expect(style.scrollbarColor).toContain(getComputedStyle(probe).color);
    probe.remove();
    await expectTableFillsTheWindow(canvasElement);
  },
};
