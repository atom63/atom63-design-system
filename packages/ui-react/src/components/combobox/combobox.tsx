'use client'

import type { ComboboxSize, MenuTone, MenuToneAlias } from '@atom63/ui-foundation'
import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox'
import type * as React from 'react'

import { cn } from '../../lib/cn'
import { menuToneAttribute, resolveMenuTone } from '../../lib/menu-tone'
import { useUILabels } from '../../labels'
import { Badge } from '../badge/badge'
import { usePortalContainer } from '../portal-container'
import { ScrollArea } from '../scroll-area/scroll-area'

/*
 * Combobox — pick one or several values from a list that typing filters (Base UI
 * Combobox). Unlike Autocomplete, the value must be one of the items: the field
 * shows the chosen item's label, and with `multiple` the chosen items show as
 * chips in the field.
 *
 * It shares Autocomplete's chrome rather than drawing its own: the field reuses
 * `.a63-Autocomplete-input-group` / `-input` / `-adornment`, the popup is the
 * shared MENU plate (`.a63-Menu-popup`) and rows are `.a63-Menu-item` with the
 * menu's check column (`.a63-Menu-item--indicator`). combobox.css holds only the
 * deltas: the chips frame and the clear button beside the trigger.
 */

export const Combobox: typeof ComboboxPrimitive.Root = ComboboxPrimitive.Root

function ChevronsUpDownIcon() {
  return (
    <svg aria-hidden fill="none" height="16" viewBox="0 0 16 16" width="16">
      <path
        d="M5 6.5 8 3.5 11 6.5M5 9.5l3 3 3-3"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg aria-hidden fill="none" height="16" viewBox="0 0 16 16" width="16">
      <path
        d="m4 4 8 8M12 4l-8 8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg aria-hidden fill="none" height="16" viewBox="0 0 16 16" width="16">
      <path
        d="M13 4.5 6.5 11 3 7.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function invalidState(invalid: boolean, ariaInvalid: React.AriaAttributes['aria-invalid']) {
  const isInvalid = invalid || ariaInvalid === true || ariaInvalid === 'true'
  return { isInvalid, invalidProps: isInvalid ? { 'data-invalid': '' } : null }
}

/* A press on the frame's own box (the touch strip) moves focus to the text box,
   as Input's wrapper does. */
function focusInput(event: React.MouseEvent<HTMLElement>) {
  if (event.target !== event.currentTarget) return
  event.preventDefault()
  event.currentTarget.querySelector<HTMLInputElement>('input')?.focus()
}

interface FieldEndProps {
  clearProps?: ComboboxPrimitive.Clear.Props
  showClear: boolean
  triggerProps?: ComboboxPrimitive.Trigger.Props
}

function FieldEnd({ clearProps, showClear, triggerProps }: FieldEndProps) {
  const labels = useUILabels()
  return (
    <>
      {showClear ? <ComboboxClear aria-label={labels.clear} {...clearProps} /> : null}
      <ComboboxTrigger aria-label={labels.showOptions} {...triggerProps} />
    </>
  )
}

export interface ComboboxInputProps extends Omit<ComboboxPrimitive.Input.Props, 'size'> {
  /** Adds a button that empties the value. */
  showClear?: boolean
  size?: ComboboxSize
  /** Draws the danger edge and sets `aria-invalid`, as `Input`'s `invalid` does. */
  invalid?: boolean
  ref?: React.Ref<HTMLInputElement>
  triggerProps?: ComboboxPrimitive.Trigger.Props
  clearProps?: ComboboxPrimitive.Clear.Props
}

/** The field for one value: the text box, the chevron trigger and an optional clear button. */
export function ComboboxInput({
  'aria-invalid': ariaInvalid,
  className,
  clearProps,
  invalid = false,
  showClear = false,
  size = 'md',
  triggerProps,
  ...props
}: ComboboxInputProps): React.ReactElement {
  const { isInvalid, invalidProps } = invalidState(invalid, ariaInvalid)
  return (
    <ComboboxPrimitive.InputGroup
      className="a63-Autocomplete-input-group a63-Combobox-input-group"
      data-size={size}
      data-slot="combobox-input-group"
      onMouseDown={focusInput}
      {...invalidProps}
    >
      <ComboboxPrimitive.Input
        aria-invalid={isInvalid ? true : ariaInvalid}
        className={cn('a63-Autocomplete-input', 'a63-Combobox-input', className)}
        data-slot="combobox-input"
        {...invalidProps}
        {...props}
      />
      <FieldEnd clearProps={clearProps} showClear={showClear} triggerProps={triggerProps} />
    </ComboboxPrimitive.InputGroup>
  )
}

export interface ComboboxChipsProps extends ComboboxPrimitive.Chips.Props {
  /** Adds a button that empties every value. */
  showClear?: boolean
  size?: ComboboxSize
  /** Draws the danger edge, as `ComboboxInput`'s `invalid` does. Mark the text box with `aria-invalid`. */
  invalid?: boolean
  triggerProps?: ComboboxPrimitive.Trigger.Props
  clearProps?: ComboboxPrimitive.Clear.Props
}

/**
 * The field for several values (`<Combobox multiple>`): the chosen values as chips, then the
 * text box (`ComboboxChipsInput`), the chevron trigger and an optional clear button.
 */
export function ComboboxChips({
  children,
  className,
  clearProps,
  invalid = false,
  showClear = false,
  size = 'md',
  triggerProps,
  ...props
}: ComboboxChipsProps): React.ReactElement {
  // The frame is the input group, so the list anchors to it and takes its width.
  return (
    <ComboboxPrimitive.InputGroup
      className={cn('a63-Combobox-chips', className)}
      data-invalid={invalid ? '' : undefined}
      data-size={size}
      data-slot="combobox-chips"
      onMouseDown={focusInput}
    >
      <ComboboxPrimitive.Chips className="a63-Combobox-chips-list" {...props}>
        {children}
      </ComboboxPrimitive.Chips>
      <FieldEnd clearProps={clearProps} showClear={showClear} triggerProps={triggerProps} />
    </ComboboxPrimitive.InputGroup>
  )
}

/** The text box inside `ComboboxChips`: it draws no frame of its own. */
export function ComboboxChipsInput({
  className,
  ...props
}: ComboboxPrimitive.Input.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Input
      className={cn('a63-Combobox-chips-input', className)}
      data-slot="combobox-input"
      {...props}
    />
  )
}

export interface ComboboxChipProps extends ComboboxPrimitive.Chip.Props {
  /** Props for the remove button; its name defaults to "Remove <label>". */
  removeProps?: ComboboxPrimitive.ChipRemove.Props
}

/** One chosen value, drawn as a muted Badge with its remove button. */
export function ComboboxChip({
  children,
  className,
  removeProps,
  ...props
}: ComboboxChipProps): React.ReactElement {
  const labels = useUILabels()
  return (
    <ComboboxPrimitive.Chip
      className={cn('a63-Combobox-chip', className)}
      data-slot="combobox-chip"
      render={<Badge variant="muted" />}
      {...props}
    >
      {children}
      <ComboboxChipRemove
        aria-label={labels.removeValue(typeof children === 'string' ? children : undefined)}
        {...removeProps}
      />
    </ComboboxPrimitive.Chip>
  )
}

export function ComboboxChipRemove({
  children,
  className,
  ...props
}: ComboboxPrimitive.ChipRemove.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.ChipRemove
      className={cn('a63-Combobox-chip-remove', className)}
      data-slot="combobox-chip-remove"
      {...props}
    >
      {children ?? <CloseIcon />}
    </ComboboxPrimitive.ChipRemove>
  )
}

export function ComboboxTrigger({
  children,
  className,
  ...props
}: ComboboxPrimitive.Trigger.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Trigger
      className={cn('a63-Autocomplete-adornment', className)}
      data-slot="combobox-trigger"
      {...props}
    >
      {children ?? (
        <ComboboxPrimitive.Icon data-slot="combobox-icon">
          <ChevronsUpDownIcon />
        </ComboboxPrimitive.Icon>
      )}
    </ComboboxPrimitive.Trigger>
  )
}

export function ComboboxClear({
  children,
  className,
  ...props
}: ComboboxPrimitive.Clear.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Clear
      className={cn('a63-Autocomplete-adornment', className)}
      data-slot="combobox-clear"
      {...props}
    >
      {children ?? <CloseIcon />}
    </ComboboxPrimitive.Clear>
  )
}

export interface ComboboxPopupProps extends ComboboxPrimitive.Popup.Props {
  align?: ComboboxPrimitive.Positioner.Props['align']
  sideOffset?: ComboboxPrimitive.Positioner.Props['sideOffset']
  alignOffset?: ComboboxPrimitive.Positioner.Props['alignOffset']
  side?: ComboboxPrimitive.Positioner.Props['side']
  anchor?: ComboboxPrimitive.Positioner.Props['anchor']
  portalProps?: ComboboxPrimitive.Portal.Props
  /** The highlight tone of the rows: `neutral` (default) or `accent`. */
  tone?: MenuTone | MenuToneAlias
}

export function ComboboxPopup({
  align = 'start',
  alignOffset,
  anchor,
  children,
  className,
  portalProps,
  side = 'bottom',
  sideOffset = 4,
  tone,
  ...props
}: ComboboxPopupProps): React.ReactElement {
  const contextPortalContainer = usePortalContainer()
  return (
    <ComboboxPrimitive.Portal
      {...portalProps}
      container={portalProps?.container ?? contextPortalContainer}
    >
      <ComboboxPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="a63-Autocomplete-positioner"
        data-slot="combobox-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <span
          className="a63-Autocomplete-surface a63-Menu-popup"
          data-slot="combobox-surface"
          data-tone={menuToneAttribute(resolveMenuTone(tone, 'neutral'))}
        >
          <ComboboxPrimitive.Popup
            className={cn('a63-Autocomplete-popup', className)}
            data-slot="combobox-popup"
            {...props}
          >
            {children}
          </ComboboxPrimitive.Popup>
        </span>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

export function ComboboxList({
  className,
  ...props
}: ComboboxPrimitive.List.Props): React.ReactElement {
  return (
    <ScrollArea orientation="vertical" scrollFade scrollbarGutter>
      <ComboboxPrimitive.List
        className={cn('a63-Autocomplete-list', className)}
        data-slot="combobox-list"
        {...props}
      />
    </ScrollArea>
  )
}

export interface ComboboxItemProps extends ComboboxPrimitive.Item.Props {
  /** Replaces the check that marks a chosen item. */
  indicatorIcon?: React.ReactNode
}

/** An item: a menu row with the check column, the check showing while it is chosen. */
export function ComboboxItem({
  children,
  className,
  indicatorIcon,
  ...props
}: ComboboxItemProps): React.ReactElement {
  return (
    <ComboboxPrimitive.Item
      className={cn('a63-Menu-item', 'a63-Menu-item--indicator', className)}
      data-slot="combobox-item"
      {...props}
    >
      <span className="a63-Menu-item-indicator">
        <ComboboxPrimitive.ItemIndicator data-slot="combobox-item-indicator">
          {indicatorIcon ?? <CheckIcon />}
        </ComboboxPrimitive.ItemIndicator>
      </span>
      {children}
    </ComboboxPrimitive.Item>
  )
}

export function ComboboxEmpty({
  className,
  ...props
}: ComboboxPrimitive.Empty.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Empty
      className={cn('a63-Autocomplete-empty', className)}
      data-slot="combobox-empty"
      {...props}
    />
  )
}

export function ComboboxGroup({
  className,
  ...props
}: ComboboxPrimitive.Group.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Group
      className={cn('a63-Autocomplete-group', className)}
      data-slot="combobox-group"
      {...props}
    />
  )
}

export function ComboboxGroupLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.GroupLabel
      className={cn('a63-Menu-label', className)}
      data-slot="combobox-group-label"
      {...props}
    />
  )
}

export function ComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props): React.ReactElement {
  // A listbox may own only options and groups (axe aria-required-children): the
  // rule is drawn for sight only, as Autocomplete's is.
  return (
    <ComboboxPrimitive.Separator
      aria-orientation={undefined}
      className={cn('a63-Menu-separator', 'a63-Autocomplete-separator', className)}
      data-slot="combobox-separator"
      role="none"
      {...props}
    />
  )
}

export const ComboboxValue: typeof ComboboxPrimitive.Value = ComboboxPrimitive.Value
export const ComboboxCollection: typeof ComboboxPrimitive.Collection = ComboboxPrimitive.Collection
export const useComboboxFilter: typeof ComboboxPrimitive.useFilter = ComboboxPrimitive.useFilter

export { ComboboxPrimitive }
