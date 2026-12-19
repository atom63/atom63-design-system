'use client'

import {
  type InputGroupAlign,
  type InputSize,
  type InputVariant,
  inputContract,
} from '@atom63/ui-foundation'
import * as React from 'react'
import { cn } from '../../lib/cn'
import { Button, type ButtonProps } from '../button'
import { Textarea, type TextareaProps } from '../textarea'
import { Input, type InputProps } from './input'

export type { InputGroupAlign }

interface InputGroupContextValue {
  disabled: boolean
  invalid: boolean
  size: InputSize
}

const InputGroupContext = React.createContext<InputGroupContextValue>({
  disabled: false,
  invalid: false,
  size: inputContract.defaultSize,
})

export interface InputGroupProps extends Omit<React.ComponentProps<'div'>, 'className'> {
  className?: string
  disabled?: boolean
  invalid?: boolean
  size?: InputSize
  /** Drop the recessed field shadow — for groups on translucent/flat chrome
   *  (search bars, toolbars). Mirrors Input's `shadow`. Defaults to true. */
  shadow?: boolean
  /** Field chrome, as on Input: `default` for form fields, `filled` for search
   *  and filter fields with an icon and placeholder, `plain` for a field inside a
   *  menu, popover or command palette. */
  variant?: InputVariant
}

/** The group's text field: the control a press on the group's own box focuses. */
const FIELD_SELECTOR = 'input:not([type="hidden"]), textarea'

const ADDON_INTERACTIVE_SELECTOR =
  "button, a, input, select, textarea, [role='button'], [role='combobox'], [role='listbox'], [data-slot='select-trigger']"

/*
 * Composable field: the group owns the recessed chrome (shared with .a63-Input)
 * and lays out `[leading addon] [field] [trailing addon]`. Compose it from
 * InputGroupInput + InputGroupAddon (+ Button/Text). `size`/`disabled`/`invalid`
 * propagate to the nested input via context, so you set state once on the group.
 *
 * Block (vertical) addon alignment + InputGroupTextarea stacking match prod
 * @atom63/ui and the foundation input-group contract.
 */
export function InputGroup({
  children,
  className,
  disabled = false,
  invalid = false,
  onMouseDown,
  shadow = true,
  size = inputContract.defaultSize,
  variant = inputContract.defaultVariant,
  ...props
}: InputGroupProps): React.ReactElement {
  const context = React.useMemo(() => ({ disabled, invalid, size }), [disabled, invalid, size])
  return (
    <InputGroupContext.Provider value={context}>
      {/* mousedown on the group's own box (its padding and the touch strip in input.css) only
          moves focus to the field, as Input's wrapper does; the field stays the one control. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the field remains the sole interactive control; the group only moves focus to it */}
      <div
        className={cn('a63-InputGroup', className)}
        onMouseDown={(event: React.MouseEvent<HTMLDivElement>) => {
          onMouseDown?.(event)
          if (event.defaultPrevented || disabled || event.target !== event.currentTarget) {
            return
          }
          event.preventDefault()
          event.currentTarget
            .querySelector<HTMLInputElement | HTMLTextAreaElement>(FIELD_SELECTOR)
            ?.focus()
        }}
        data-disabled={disabled ? '' : undefined}
        data-invalid={invalid ? '' : undefined}
        data-shadow={shadow ? undefined : 'false'}
        data-size={size}
        data-slot="input-group"
        data-variant={variant}
        role="group"
        {...props}
      >
        {children}
      </div>
    </InputGroupContext.Provider>
  )
}

export type InputGroupAddonAlign = InputGroupAlign

export interface InputGroupAddonProps extends Omit<React.ComponentProps<'div'>, 'className'> {
  align?: InputGroupAddonAlign
  className?: string
}

/*
 * A leading/trailing (or block) slot for icons, text, buttons, or shortcuts.
 * Clicking dead space in the addon focuses the field (unless an interactive
 * child was clicked) — prod @atom63/ui parity.
 */
export function InputGroupAddon({
  align = 'inline-start',
  children,
  className,
  onMouseDown,
  ...props
}: InputGroupAddonProps): React.ReactElement {
  return (
    // mousedown only delegates focus to the field (the real control); the addon is a decorative slot
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- the input remains the sole interactive control
    <div
      className={cn('a63-InputGroup-addon', className)}
      data-align={align}
      data-slot="input-group-addon"
      onMouseDown={(event: React.MouseEvent<HTMLDivElement>) => {
        onMouseDown?.(event)
        if (event.defaultPrevented) {
          return
        }
        const target = event.target as HTMLElement
        if (target.closest(ADDON_INTERACTIVE_SELECTOR)) {
          return
        }
        event.preventDefault()
        const parent = event.currentTarget.parentElement
        const field = parent?.querySelector<HTMLInputElement | HTMLTextAreaElement>(FIELD_SELECTOR)
        if (field && !parent?.querySelector('input:focus, textarea:focus')) {
          field.focus()
        }
      }}
      {...props}
    >
      {children}
    </div>
  )
}

export type InputGroupInputProps = Omit<InputProps, 'unstyled' | 'variant'>

/*
 * The chrome-less field for a group — reads size/disabled/invalid from context.
 * A per-input `size` overrides the group's context size (prod parity: prod's
 * InputGroupInput passes InputProps through unchanged so an individual field can
 * override the group).
 */
export function InputGroupInput({
  disabled,
  invalid,
  size,
  ...props
}: InputGroupInputProps): React.ReactElement {
  const {
    disabled: groupDisabled,
    invalid: groupInvalid,
    size: groupSize,
  } = React.useContext(InputGroupContext)
  return (
    <Input
      disabled={disabled ?? groupDisabled}
      invalid={invalid ?? groupInvalid}
      size={size ?? groupSize}
      unstyled
      {...props}
    />
  )
}

export type InputGroupTextareaProps = Omit<TextareaProps, 'unstyled'>

/* Chrome-less textarea for block-aligned groups (prod InputGroupTextarea). */
export function InputGroupTextarea({
  disabled,
  ...props
}: InputGroupTextareaProps): React.ReactElement {
  const { disabled: groupDisabled, invalid: groupInvalid } = React.useContext(InputGroupContext)
  return (
    <Textarea
      aria-invalid={props['aria-invalid'] ?? (groupInvalid || undefined)}
      disabled={disabled ?? groupDisabled}
      unstyled
      {...props}
    />
  )
}

export type InputGroupButtonProps = ButtonProps

/* A compact ghost button sized to sit inside the field (e.g. clear / submit). A component that
 * composes the group names its own button with `data-slot` (Autocomplete's trigger and clear);
 * `data-input-group-button` keeps the in-field look either way. */
export function InputGroupButton({
  size = 'xs',
  variant = 'ghost',
  ...props
}: InputGroupButtonProps): React.ReactElement {
  return (
    <Button
      data-input-group-button=""
      data-slot="input-group-button"
      size={size}
      variant={variant}
      {...props}
    />
  )
}

export type InputGroupTextProps = Omit<React.ComponentProps<'span'>, 'className'> & {
  className?: string
}

/* Muted inline text — a prefix like `https://` or a unit suffix. */
export function InputGroupText({
  children,
  className,
  ...props
}: InputGroupTextProps): React.ReactElement {
  return (
    <span className={cn('a63-InputGroup-text', className)} data-slot="input-group-text" {...props}>
      {children}
    </span>
  )
}
