// @ts-check
import React from 'react';
import { Label } from '../../primitives/label';
import { cn } from '../../lib/utils';

const WIDTH_CLASSES = {
  full: 'w-full',
  // Two fields on a row from `sm` up, one on phones.
  half: 'w-full sm:w-[calc(50%-0.5rem)]',
  // One field on a row on phones, two from `sm`, three from `lg`.
  third: 'w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.75rem)]',
};

/**
 * One field in a `FilterContainer`: a small label above its input.
 * @param {Object} props
 * @param {React.ReactNode} props.label - The label above the input
 * @param {React.ReactNode} props.children - The input
 * @param {'full' | 'half' | 'third'} [props.size='full'] - Width in the form
 * @param {string} [props.htmlFor] - The `id` of the input, so that the label names it
 * @returns {React.JSX.Element}
 */
export function FilterField({ label, children, size = 'full', htmlFor }) {
  return (
    <div className={WIDTH_CLASSES[size] ?? WIDTH_CLASSES.full}>
      <Label htmlFor={htmlFor} className="text-xs font-normal text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}
