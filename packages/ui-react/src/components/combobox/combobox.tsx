'use client'

import {
  type ComboboxSize,
  type InputVariant,
  inputContract,
  type MenuTone,
  type MenuToneAlias,
} from '@atom63/ui-foundation'
import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox'
import type * as React from 'react'

import { cn } from '../../lib/cn'
import { menuToneAttribute, resolveMenuTone } from '../../lib/menu-tone'
import { useUILabels } from '../../labels'
import { Badge } from '../badge/badge'
import { InputGroupButton } from '../input/input-group'
import { usePortalContainer } from '../portal-container'
import { ScrollArea } from '../scroll-area/scroll-area'

/*
 * Combobox — pick one or several values from a list that typing filters (Base UI
 * Combobox). Unlike Autocomplete, the value must be one of the items: the field
 * shows the chosen item's label, and with `multiple` the chosen items show as
 * chips in the field.
 *
 * It draws no field of its own: the field is Input's InputGroup (`.a63-InputGroup`,
 * Input's text field, addons and in-field buttons), so Input's recipe draws it in
 * every size, variant and state, as it does Autocomplete's. The popup is the shared
 * MENU plate (`.a63-Menu-popup`) and rows are `.a63-Menu-item` with the menu's check
 * column (`.a63-Menu-item--indicator`). combobox.css holds only the deltas: the
 * chips frame that grows as chips wrap, its bare text box and the chips.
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
  return invalid || ariaInvalid === true || ariaInvalid === 'true'
}

/* The group's own marks. Base UI marks the group disabled from the root and invalid from a
   Field; these add the field's own, set only when true so an absent value never clears Base UI's. */
function groupMarks(disabled: boolean | undefined, invalid: boolean) {
  return {
    ...(disabled ? { 'data-disabled': '' } : null),
    ...(invalid ? { 'data-invalid': '' } : null),
  }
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

/**
 * The field's end: the optional clear button, then the trigger, as the group's in-field buttons.
 * They sit straight in the group, not in an addon: Base UI hides the group's other children from
 * assistive tech while the list is open, and the clear button, which mounts once there is a
 * value, must stay reachable.
 */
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
  /** Field chrome, as on Input: `default` for a form field, `filled` for a search or filter
   *  field on a page, `plain` for a field inside a menu, popover or command palette. */
  variant?: InputVariant
  /** Draws the danger edge and sets `aria-invalid`, as `Input`'s `invalid` does. */
  invalid?: boolean
  ref?: React.Ref<HTMLInputElement>
  triggerProps?: ComboboxPrimitive.Trigger.Props
  clearProps?: ComboboxPrimitive.Clear.Props
}

/**
 * The field for one value: an InputGroup (Input's field in every size, variant and state) with
 * the text box, then an optional clear button and the chevron trigger as its in-field buttons.
 */
export function ComboboxInput({
  'aria-invalid': ariaInvalid,
  className,
  clearProps,
  disabled,
  invalid = false,
  showClear = false,
  size = inputContract.defaultSize,
  triggerProps,
  variant = inputContract.defaultVariant,
  ...props
}: ComboboxInputProps): React.ReactElement {
  const isInvalid = invalidState(invalid, ariaInvalid)
  return (
    <ComboboxPrimitive.InputGroup
      className="a63-InputGroup a63-Combobox-input-group"
      data-size={size}
      data-slot="combobox-input-group"
      data-variant={variant}
      onMouseDown={focusInput}
      {...groupMarks(disabled, isInvalid)}
    >
      <ComboboxPrimitive.Input
        aria-invalid={isInvalid ? true : ariaInvalid}
        className={cn('a63-Input-field', 'a63-Combobox-input', className)}
        data-slot="combobox-input"
        disabled={disabled}
        // The field keeps the mark it always carried, for callers that read it.
        {...(isInvalid ? { 'data-invalid': '' } : null)}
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
  /** Field chrome, as `ComboboxInput`'s `variant`. */
  variant?: InputVariant
  /** Draws the danger edge, as `ComboboxInput`'s `invalid` does. Mark the text box with `aria-invalid`. */
  invalid?: boolean
  triggerProps?: ComboboxPrimitive.Trigger.Props
  clearProps?: ComboboxPrimitive.Clear.Props
}

/**
 * The field for several values (`<Combobox multiple>`): an InputGroup, drawn as
 * `ComboboxInput`'s, that grows as the chosen values wrap; the chips and the text box
 * (`ComboboxChipsInput`) fill it, then an optional clear button and the chevron trigger.
 */
export function ComboboxChips({
  children,
  className,
  clearProps,
  invalid = false,
  showClear = false,
  size = inputContract.defaultSize,
  triggerProps,
  variant = inputContract.defaultVariant,
  ...props
}: ComboboxChipsProps): React.ReactElement {
  // The frame is the input group, so the list anchors to it and takes its width.
  return (
    <ComboboxPrimitive.InputGroup
      className={cn('a63-InputGroup', 'a63-Combobox-chips', className)}
      data-size={size}
      data-slot="combobox-chips"
      data-variant={variant}
      onMouseDown={focusInput}
      {...groupMarks(undefined, invalid)}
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

/** Opens the full list: the group's in-field button (InputGroupButton). */
export function ComboboxTrigger({
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      render={<InputGroupButton size="icon-xs" />}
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

/** Empties the value: the group's in-field button (InputGroupButton). */
export function ComboboxClear({
  children,
  ...props
}: ComboboxPrimitive.Clear.Props): React.ReactElement {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      render={<InputGroupButton size="icon-xs" />}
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
