// @ts-check
'use client'
import React from 'react';
import { TableSizeContext, tableVariants } from '../primitives/table';
import { cn } from '../lib/utils';

// Map variant to appropriate background classes
const VARIANTS = {
	'soft': 'bg-gray-50/50 dark:bg-transparent',
	'outlined': 'bg-card',
	'plain': 'bg-transparent'
};

// Each rule names its section: that beats the `[&_tr]:border-b` of TableHeader.
const NO_ROW_LINES = '[&>thead>tr]:border-b-0 [&>tbody>tr]:border-b-0 [&>tfoot>tr]:border-b-0 [&>tfoot]:border-t-0';
// A line before every cell but the first of its row. The row under a `rowSpan` cell starts one
// column later, so that cell draws the line on its other side.
const COLUMN_LINES = '[&>*>tr>*+*]:border-s [&>*>tr>[rowspan]:not(:last-child)]:border-e';

/**
 * The seven values of Joy UI's `borderAxis`. `edges` go on the scroll box, so that they stay in
 * place while the table scrolls; `lines` go on the table. Lines between rows are the default of
 * the parts.
 */
const BORDER_AXES = {
	none: { edges: '', lines: NO_ROW_LINES },
	x: { edges: 'border-y rounded-none', lines: '' },
	xBetween: { edges: '', lines: '' },
	y: { edges: 'border-x rounded-none', lines: `${NO_ROW_LINES} ${COLUMN_LINES}` },
	yBetween: { edges: '', lines: `${NO_ROW_LINES} ${COLUMN_LINES}` },
	both: { edges: 'border', lines: COLUMN_LINES },
	bothBetween: { edges: '', lines: COLUMN_LINES }
};
const DEFAULT_BORDERS = { edges: 'border', lines: '' };

/**
 * The T0 Static table: a few fixed rows, with no sorting and no pages. For a list of records,
 * use DataTable. Scrolls sideways in its own box when it is wider than the page.
 * @param {Object} props
 * @param {string} [props.type='topHeader'] - Table header type ('topHeader' or 'sideHeader')
 * @param {'none' | 'x' | 'xBetween' | 'y' | 'yBetween' | 'both' | 'bothBetween'} [props.borderAxis] -
 *   Which lines to draw, as in Joy UI: `x` between rows, `y` between columns, `both` for a grid.
 *   These also draw the outer edges on their axis; with `Between`, only the lines between cells.
 *   Not set: a frame, and lines between rows.
 * @param {React.ReactNode} props.children - Table content
 * @param {'sm' | 'md' | 'lg'} [props.size='sm'] - Padding and text size of the cells. A class on a
 *   TableCell or TableHead replaces them for that cell.
 * @param {'soft' | 'outlined' | 'plain'} [props.variant='soft'] - Table visual variant
 * @param {string} [props.className] - Optional additional CSS classes for the table
 * @param {string} [props.containerClassName] - Optional classes for the scroll container.
 *   For a header that stays in view, give the container a height limit (`max-h-96`, or
 *   `flex-1 min-h-0` in a flex column) and the TableHeader `sticky top-0 z-10 bg-background`.
 *   Without a height limit the page scrolls, and the header scrolls with it.
 * @returns {React.JSX.Element}
 */
export default function Table({ type = 'topHeader', borderAxis, children, size = 'sm', variant = 'soft', className, containerClassName, ...props }) {
	const known_size = ['sm', 'md', 'lg'].includes(size) ? size : 'sm';
	const borders = (borderAxis && BORDER_AXES[borderAxis]) || DEFAULT_BORDERS;

	// Apply type-specific styles
	const typeClasses = type === 'sideHeader'
		? '[&_tr>*:first-child]:bg-gray-50 dark:[&_tr>*:first-child]:bg-muted [&_tr>*:first-child]:font-light'
		: '';

	// The <table> is drawn here and not with the primitive Table, which adds a scroll box of its
	// own: a sticky header would stick to that inner box, which never scrolls.
	return (
		<TableSizeContext.Provider value={known_size}>
			<div className={cn('relative w-full overflow-auto rounded-md', borders.edges, containerClassName)}>
				<table
					className={cn(
						tableVariants(),
						known_size === 'lg' && 'text-base',
						VARIANTS[variant] || VARIANTS.soft,
						typeClasses,
						borders.lines,
						className
					)}
					{...props}
				>
					{children}
				</table>
			</div>
		</TableSizeContext.Provider>
	)
}
