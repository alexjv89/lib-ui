// @ts-check
'use client';
import React from 'react';
import { Filter } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../../primitives/accordion';
import { Button } from '../../primitives/button';

/** True inside the phone dialog of `FoldFilterContainer`, which has its own title. */
export const FilterDialogContext = React.createContext(false);

/**
 * The filter form: the fields, then Reset and Apply, in a box that opens and closes. In the phone
 * dialog of `FoldFilterContainer` it renders the form without the box.
 * @param {Object} props
 * @param {React.ReactNode} props.children - Filter form fields
 * @param {(event: React.FormEvent<HTMLFormElement>) => void} props.onSubmit - Form submit handler
 * @param {() => void} props.onReset - Reset button handler
 * @param {string} [props.title='Filter'] - Title of the box
 * @param {boolean} [props.defaultExpanded=true] - Whether the box starts open
 * @param {(expanded: boolean) => void} [props.onExpandedChange] - Called when the user opens or closes the box
 * @param {string} [props.submitButtonText='Apply filter'] - Submit button text
 * @param {string} [props.resetButtonText='Reset'] - Reset button text
 * @param {{ apply: boolean, reset: boolean }} [props.loading] - Loading states for buttons
 * @returns {React.JSX.Element}
 */
export function FilterContainer({
  children,
  onSubmit,
  onReset,
  title = 'Filter',
  defaultExpanded = true,
  onExpandedChange,
  submitButtonText = 'Apply filter',
  resetButtonText = 'Reset',
  loading = { apply: false, reset: false },
}) {
  const is_in_dialog = React.useContext(FilterDialogContext);

  const form = (
    <form onSubmit={onSubmit}>
      <div className="flex flex-wrap gap-x-4 gap-y-3">
        {children}

        <div className="flex flex-col sm:flex-row gap-2 w-full mt-1">
          <Button
            type="button"
            className="flex-1"
            variant="outline"
            onClick={onReset}
            disabled={loading.apply}
            loading={loading.reset}
          >
            {resetButtonText}
          </Button>
          <Button
            type="submit"
            className="flex-1 gap-2"
            variant="default"
            disabled={loading.reset}
            loading={loading.apply}
          >
            {!loading.apply && <Filter className="h-4 w-4" />}
            {submitButtonText}
          </Button>
        </div>
      </div>
    </form>
  );

  if (is_in_dialog) return form;

  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={defaultExpanded ? 'filter' : undefined}
      onValueChange={(value) => onExpandedChange?.(value === 'filter')}
      className="border rounded-sm"
    >
      <AccordionItem value="filter">
        <AccordionTrigger className="px-3 py-2 hover:no-underline">
          <span className="text-sm font-normal text-muted-foreground">{title}</span>
        </AccordionTrigger>
        <AccordionContent className="px-3 pb-3 pt-1">{form}</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
