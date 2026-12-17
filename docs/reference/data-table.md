# DataTable: Sorting and Server Mode

`DataTable` wraps TanStack React Table.

- Columns sort by default; opt a column out with `enableSorting: false`. `initialState.sorting`
  is the default order.
- `mode="server"` keeps the sort in the URL (`sort_by`, `sort_order`) and renders `Pagination`
  from `total` or `hasMore`, with `pageSize`.
- In server mode, new rows after a change of the URL (page, sort, filter) start at the first row. New
  rows with the same URL, such as a refresh after an edit, keep the scroll position.
- A string header renders as `SortableHeader`; `DateHeader` is for date columns.
- `Pagination` (`components/Pagination`) keeps the page in the URL `page` and keeps the other
  params.
