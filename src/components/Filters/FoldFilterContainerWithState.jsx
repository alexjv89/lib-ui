// @ts-check
'use client';
import FoldFilterContainer from './FoldFilterContainer';

/** @param {boolean} collapsed */
function rememberCollapsed(collapsed) {
  document.cookie = `sidebar_collapsed=${collapsed}; path=/; max-age=31536000; SameSite=Lax`;
}

/**
 * `FoldFilterContainer` that remembers for a year whether the user folded the panel, in the
 * `sidebar_collapsed` cookie (`true` or `false`). The page reads the cookie on the server and passes
 * it as `initialIsCollapsed`, so the first paint is already right:
 * `(await cookies()).get('sidebar_collapsed')?.value === 'true'`.
 * Only a click of the user changes the cookie, not a panel that folds by itself after Apply.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.columnOne - Filter panel content
 * @param {React.ReactNode} props.columnTwo - The list
 * @param {Object} [props.searchParams] - The URL's search parameters
 * @param {string[]} [props.filterKeys] - The search parameters that count as an applied filter
 * @param {string} [props.title] - Title of the phone dialog
 * @param {boolean} [props.initialIsCollapsed] - Whether the panel starts folded
 * @returns {React.JSX.Element}
 */
export default function FoldFilterContainerWithState(props) {
  return <FoldFilterContainer {...props} onToggleCollapse={rememberCollapsed} />;
}
