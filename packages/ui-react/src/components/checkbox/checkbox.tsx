'use client'

import { type CheckboxIndicator, type CheckboxSize, checkboxContract } from '@atom63/ui-foundation'
import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox'
import { CheckboxGroup as CheckboxGroupPrimitive } from '@base-ui/react/checkbox-group'
import type * as React from 'react'

import { cn } from '../../lib/cn'

export type CheckboxProps = Omit<CheckboxPrimitive.Root.Props, 'className'> & {
  className?: string
  /** `hidden` keeps the checkbox focusable and announced but draws no box, for choice cards. */
  indicator?: CheckboxIndicator
  size?: CheckboxSize
}

const CheckIcon = (
  <svg aria-hidden="true" fill="none" viewBox="0 0 16 16">
    <path
      d="M13 4.5 6.5 11 3 7.5"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  </svg>
)
const MinusIcon = (
  <svg aria-hidden="true" fill="none" viewBox="0 0 16 16">
    <path d="M3.5 8h9" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
  </svg>
)

/*
 * Checkbox — the selection archetype (bistate + indeterminate). `Checkbox.Root`
 * is the box, `Checkbox.Indicator` the accent fill + icon overlay. Checked fills
 * with the shared --a63-selection-accent (brand primary). Base UI stamps
 * data-checked / data-indeterminate / data-unchecked / data-disabled.
 */
export function Checkbox({
  className,
  indicator = checkboxContract.defaultIndicator,
  size = checkboxContract.defaultSize,
  ...props
}: CheckboxProps): React.ReactElement {
  return (
    <CheckboxPrimitive.Root
      className={cn('a63-Checkbox', className)}
      data-indicator={indicator}
      data-size={size}
      data-slot="checkbox"
      {...props}
    >
      <CheckboxPrimitive.Indicator
        className="a63-Checkbox-indicator"
        data-slot="checkbox-indicator"
        render={(indicatorProps, state) => (
          <span {...indicatorProps}>{state.indeterminate ? MinusIcon : CheckIcon}</span>
        )}
      />
    </CheckboxPrimitive.Root>
  )
}

export type CheckboxGroupProps = Omit<CheckboxGroupPrimitive.Props, 'className'> & {
  className?: string
}

/*
 * CheckboxGroup — holds the checked values of a set of checkboxes as one array
 * and stacks them. Give each Checkbox a `value`; a Checkbox with `parent` checks
 * or clears every value in `allValues` and shows the mixed state in between.
 */
export function CheckboxGroup({ className, ...props }: CheckboxGroupProps): React.ReactElement {
  return (
    <CheckboxGroupPrimitive
      className={cn('a63-CheckboxGroup', className)}
      data-slot="checkbox-group"
      {...props}
    />
  )
}

export { CheckboxGroupPrimitive, CheckboxPrimitive }
