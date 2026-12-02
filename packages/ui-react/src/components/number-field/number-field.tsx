'use client'

import { type NumberFieldSize, numberFieldContract } from '@atom63/ui-foundation'
import { NumberField as NumberFieldPrimitive } from '@base-ui/react/number-field'
import { Minus, Plus } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../../lib/cn'
import { InputGroup, InputGroupAddon, InputGroupButton } from '../input'

export type NumberFieldProps = Omit<NumberFieldPrimitive.Root.Props, 'className' | 'render'> & {
  className?: string
  /** Extra class on the inner text field. */
  inputClassName?: string
  size?: NumberFieldSize
  invalid?: boolean
  /** Accessible names of the step buttons; pass translated strings. */
  decrementLabel?: string
  incrementLabel?: string
  /** Replace the step buttons' icons (lucide Minus and Plus by default). */
  decrementIcon?: React.ReactNode
  incrementIcon?: React.ReactNode
  /** Hide the step buttons, for a dense row where arrow keys and the wheel are enough. */
  showSteppers?: boolean
  /** Labels the input when no visible Label points at it. */
  'aria-label'?: string
  'aria-labelledby'?: string
}

/*
 * A number a person types or nudges: the field chrome of InputGroup, a step
 * button on each side, and Base UI NumberField behaviour (arrow keys, Shift for
 * the large step, the wheel while focused, clamping to min and max, locale
 * formatting). Use it for an exact value such as a seed, a count or a size.
 * Use Slider when the position in a range matters more than the number, and
 * Input for a value that only looks numeric (a postcode, a card number).
 */
export function NumberField({
  className,
  inputClassName,
  size = numberFieldContract.defaultSize,
  invalid = false,
  disabled,
  decrementLabel = 'Decrease',
  incrementLabel = 'Increase',
  decrementIcon,
  incrementIcon,
  showSteppers = true,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  ...props
}: NumberFieldProps): React.ReactElement {
  return (
    <NumberFieldPrimitive.Root
      className={cn('a63-NumberField', className)}
      data-size={size}
      data-slot="number-field"
      disabled={disabled}
      {...props}
    >
      <NumberFieldPrimitive.Group
        render={<InputGroup disabled={disabled} invalid={invalid} size={size} />}
      >
        {showSteppers ? (
          <InputGroupAddon>
            <NumberFieldPrimitive.Decrement
              render={<InputGroupButton aria-label={decrementLabel} size="icon-xs" tone="muted" />}
            >
              {decrementIcon ?? <Minus aria-hidden />}
            </NumberFieldPrimitive.Decrement>
          </InputGroupAddon>
        ) : null}
        <NumberFieldPrimitive.Input
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-invalid={invalid || undefined}
          className={cn('a63-Input-field a63-NumberField-input', inputClassName)}
          data-slot="number-field-input"
        />
        {showSteppers ? (
          <InputGroupAddon align="inline-end">
            <NumberFieldPrimitive.Increment
              render={<InputGroupButton aria-label={incrementLabel} size="icon-xs" tone="muted" />}
            >
              {incrementIcon ?? <Plus aria-hidden />}
            </NumberFieldPrimitive.Increment>
          </InputGroupAddon>
        ) : null}
      </NumberFieldPrimitive.Group>
    </NumberFieldPrimitive.Root>
  )
}
