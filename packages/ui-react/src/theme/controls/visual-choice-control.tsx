'use client'

import type * as React from 'react'
import { cn } from '../../lib/cn'
import { useSelectionPlate } from './use-selection-plate'

export interface VisualChoiceOption<T extends string> {
  id: T
  name: string
  renderVisual: (selected: boolean) => React.ReactNode
}

export interface VisualChoiceControlProps<T extends string> {
  className?: string
  columns?: 3 | 4 | 5
  /**
   * Hide each card's name under its preview, for previews that read on their own (a type
   * size). The name stays the card's accessible name; show the current one elsewhere, such as
   * an `AppearanceSection` value.
   */
  hideLabels?: boolean
  /** Accessible name for the group (sr-only `<legend>`), e.g. the axis title. */
  label: string
  onChange: (value: T) => void
  options: readonly VisualChoiceOption<T>[]
  value: T
}

/*
 * VisualChoiceControl — a tray of cards where each option renders its own rich
 * preview (a window mockup, an "Aa" in a typeface, a radius box, …), with the
 * segmented control's raised plate sliding behind the chosen one. Cards use
 * `aria-pressed` toggle semantics rather than role="radio" on a button; the
 * label is each card's accessible name. The
 * `<fieldset>` group is named by an sr-only `<legend>` (the `label` prop).
 */
export function VisualChoiceControl<T extends string>({
  className,
  columns = 4,
  hideLabels = false,
  label,
  onChange,
  options,
  value,
}: VisualChoiceControlProps<T>): React.ReactElement {
  const plate = useSelectionPlate<HTMLFieldSetElement>(
    '[data-slot="visual-choice-option"]',
    options.findIndex(option => option.id === value),
    options.length
  )
  return (
    <fieldset
      // craft-allow: grid-columns — the column template is in visual-choice-control.native.css.
      className={cn('a63-VisualChoiceControl grid min-w-0', className)}
      data-columns={columns}
      data-slot="visual-choice-control"
      ref={plate.ref}
    >
      <legend className="sr-only">{label}</legend>
      <span
        aria-hidden="true"
        className="a63-VisualChoiceControl-plate"
        data-slot="visual-choice-plate"
        hidden={!plate.style}
        style={plate.style ?? undefined}
      />
      {options.map(option => {
        const selected = option.id === value
        return (
          <button
            aria-pressed={selected}
            className={cn(
              'a63-VisualChoiceControl-option relative flex flex-col items-center overflow-hidden text-center',
              // A name on two lines makes its row taller; the previews beside it stay level.
              hideLabels ? 'justify-center' : 'justify-start'
            )}
            data-labels={hideLabels ? 'hidden' : undefined}
            data-slot="visual-choice-option"
            data-state={selected ? 'checked' : 'unchecked'}
            key={option.id}
            onClick={() => onChange(option.id)}
            type="button"
          >
            {option.renderVisual(selected)}
            <span
              className={cn(
                'a63-VisualChoiceControl-label max-w-full overflow-hidden text-balance',
                hideLabels && 'sr-only'
              )}
            >
              {option.name}
            </span>
          </button>
        )
      })}
    </fieldset>
  )
}
