'use client'

import {
  type AutocompleteSize,
  type AutocompleteSizeAlias,
  type InputVariant,
  inputContract,
  type MenuTone,
  type MenuToneAlias,
} from '@atom63/ui-foundation'
import { Autocomplete as AutocompletePrimitive } from '@base-ui/react/autocomplete'
import type * as React from 'react'

import { cn } from '../../lib/cn'
import { useUILabels } from '../../labels'
import { menuToneAttribute, resolveMenuTone } from '../../lib/menu-tone'
import { InputGroupButton } from '../input/input-group'
import { usePortalContainer } from '../portal-container'
import { ScrollArea } from '../scroll-area/scroll-area'

/*
 * Autocomplete — a text input with a filtered, portaled suggestion list (Base UI
 * Autocomplete). Faithful port of prod @atom63/ui autocomplete.tsx: every part is
 * kept with the same name + props — Root (Autocomplete) / Input (InputGroup +
 * Input + optional Trigger/Clear addons) / Popup / List / Item / Group /
 * GroupLabel / Empty / Separator / Row / Value / Status / Collection / Trigger /
 * Clear — plus the useAutocompleteFilter hook and the AutocompletePrimitive
 * re-export.
 *
 * The field is Input's: an InputGroup (`.a63-InputGroup`, `.a63-Input-field`,
 * `.a63-InputGroup-addon` and InputGroupButton), so Input's recipe draws it in every
 * size, variant and state. The popup is Menu's plate and rows. Prod's icon-font
 * glyphs (chevron/close) are inline SVGs.
 */

export const Autocomplete: typeof AutocompletePrimitive.Root = AutocompletePrimitive.Root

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

export interface AutocompleteInputProps extends Omit<AutocompletePrimitive.Input.Props, 'size'> {
  showTrigger?: boolean
  showClear?: boolean
  startAddon?: React.ReactNode
  /** A contract size, or a number for the native character width. `'default'` is a deprecated
   *  alias of `'md'`. */
  size?: AutocompleteSize | AutocompleteSizeAlias | number
  /** Field chrome, as on Input: `default` for a form field, `filled` for a search or filter
   *  field on a page, `plain` for a field inside a menu, popover or command palette. */
  variant?: InputVariant
  /** Draws the danger edge and sets `aria-invalid`, as `Input`'s `invalid` does.
   *  `aria-invalid` on its own draws the same state. */
  invalid?: boolean
  ref?: React.Ref<HTMLInputElement>
  triggerProps?: AutocompletePrimitive.Trigger.Props
  clearProps?: AutocompletePrimitive.Clear.Props
}

/**
 * The field: an InputGroup, so it is Input's field in every size, variant and state (Input's
 * recipe draws it), with the start addon at its start and the clear and trigger buttons as the
 * group's in-field buttons at its end.
 */
export function AutocompleteInput({
  'aria-invalid': ariaInvalid,
  className,
  clearProps,
  disabled,
  invalid = false,
  showClear = false,
  showTrigger = false,
  size,
  startAddon,
  triggerProps,
  variant = inputContract.defaultVariant,
  ...props
}: AutocompleteInputProps): React.ReactElement {
  const labels = useUILabels()
  const sizeValue = size === undefined || size === 'default' ? inputContract.defaultSize : size
  // A number is the native <input size> (a width in characters); the field keeps the default
  // step, as Input does with a numeric size.
  const dataSize = typeof sizeValue === 'number' ? inputContract.defaultSize : sizeValue
  const nativeSize = typeof sizeValue === 'number' ? sizeValue : undefined
  const isInvalid = invalid || ariaInvalid === true || ariaInvalid === 'true'

  return (
    <AutocompletePrimitive.InputGroup
      className="a63-InputGroup a63-Autocomplete-input-group"
      // A press on the group's own box (the touch strip in input.css) moves focus to the field,
      // as InputGroup's does.
      onMouseDown={focusField}
      data-size={dataSize}
      data-slot="autocomplete-input-group"
      data-variant={variant}
      // Base UI marks the group disabled from the root; a disabled field marks it too. Set only
      // when true, so an absent value never clears Base UI's own attribute.
      {...(disabled ? { 'data-disabled': '' } : null)}
      {...(isInvalid ? { 'data-invalid': '' } : null)}
    >
      {startAddon ? (
        <div
          aria-hidden="true"
          className="a63-InputGroup-addon"
          data-align="inline-start"
          data-slot="autocomplete-start-addon"
        >
          {startAddon}
        </div>
      ) : null}
      <AutocompletePrimitive.Input
        aria-invalid={isInvalid ? true : ariaInvalid}
        className={cn('a63-Input-field', className)}
        data-slot="autocomplete-input"
        disabled={disabled}
        // The field keeps the mark it always carried, for callers that read it.
        {...(isInvalid ? { 'data-invalid': '' } : null)}
        size={nativeSize}
        {...props}
      />
      {/* Straight in the group, not in an addon: Base UI hides the group's other children from
          assistive tech while the list is open, and the clear button, which mounts once there
          is a query, must stay reachable. */}
      {showClear ? (
        <AutocompleteClear
          // Icon-only buttons need a name; callers can override it via clearProps.
          aria-label={labels.clear}
          {...clearProps}
        />
      ) : null}
      {showTrigger ? (
        <AutocompleteTrigger aria-label={labels.showSuggestions} {...triggerProps}>
          {triggerProps?.children ?? (
            <AutocompletePrimitive.Icon data-slot="autocomplete-icon">
              <ChevronsUpDownIcon />
            </AutocompletePrimitive.Icon>
          )}
        </AutocompleteTrigger>
      ) : null}
    </AutocompletePrimitive.InputGroup>
  )
}

/** Moves focus to the field when a press lands on the group's own box, not on a part of it. */
function focusField(event: React.MouseEvent<HTMLDivElement>) {
  if (event.target !== event.currentTarget) return
  event.preventDefault()
  event.currentTarget.querySelector<HTMLInputElement>('[data-slot$="-input"]')?.focus()
}

export interface AutocompletePopupProps extends AutocompletePrimitive.Popup.Props {
  align?: AutocompletePrimitive.Positioner.Props['align']
  sideOffset?: AutocompletePrimitive.Positioner.Props['sideOffset']
  alignOffset?: AutocompletePrimitive.Positioner.Props['alignOffset']
  side?: AutocompletePrimitive.Positioner.Props['side']
  anchor?: AutocompletePrimitive.Positioner.Props['anchor']
  portalProps?: AutocompletePrimitive.Portal.Props
  /** The highlight tone of the rows: `neutral` (default) or `accent`. */
  tone?: MenuTone | MenuToneAlias
}

export function AutocompletePopup({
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
}: AutocompletePopupProps): React.ReactElement {
  const contextPortalContainer = usePortalContainer()
  return (
    <AutocompletePrimitive.Portal
      {...portalProps}
      container={portalProps?.container ?? contextPortalContainer}
    >
      <AutocompletePrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="a63-Autocomplete-positioner"
        data-slot="autocomplete-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <span
          className="a63-Autocomplete-surface a63-Menu-popup"
          data-tone={menuToneAttribute(resolveMenuTone(tone, 'neutral'))}
        >
          <AutocompletePrimitive.Popup
            className={cn('a63-Autocomplete-popup', className)}
            data-slot="autocomplete-popup"
            {...props}
          >
            {children}
          </AutocompletePrimitive.Popup>
        </span>
      </AutocompletePrimitive.Positioner>
    </AutocompletePrimitive.Portal>
  )
}

export function AutocompleteItem({
  children,
  className,
  ...props
}: AutocompletePrimitive.Item.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Item
      className={cn('a63-Menu-item', 'a63-Autocomplete-item', className)}
      data-slot="autocomplete-item"
      {...props}
    >
      {children}
    </AutocompletePrimitive.Item>
  )
}

export function AutocompleteSeparator({
  className,
  ...props
}: AutocompletePrimitive.Separator.Props): React.ReactElement {
  // A listbox may own only options and groups, so a separator role inside the
  // popup fails axe (aria-required-children). The rule is drawn for sight only.
  return (
    <AutocompletePrimitive.Separator
      aria-orientation={undefined}
      className={cn('a63-Menu-separator', 'a63-Autocomplete-separator', className)}
      data-slot="autocomplete-separator"
      role="none"
      {...props}
    />
  )
}

export function AutocompleteGroup({
  className,
  ...props
}: AutocompletePrimitive.Group.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Group
      className={cn('a63-Autocomplete-group', className)}
      data-slot="autocomplete-group"
      {...props}
    />
  )
}

export function AutocompleteGroupLabel({
  className,
  ...props
}: AutocompletePrimitive.GroupLabel.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.GroupLabel
      className={cn('a63-Menu-label', 'a63-Autocomplete-group-label', className)}
      data-slot="autocomplete-group-label"
      {...props}
    />
  )
}

export function AutocompleteEmpty({
  className,
  ...props
}: AutocompletePrimitive.Empty.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Empty
      className={cn('a63-Autocomplete-empty', className)}
      data-slot="autocomplete-empty"
      {...props}
    />
  )
}

export function AutocompleteRow({
  className,
  ...props
}: AutocompletePrimitive.Row.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Row
      className={cn('a63-Autocomplete-row', className)}
      data-slot="autocomplete-row"
      {...props}
    />
  )
}

export function AutocompleteValue({
  ...props
}: AutocompletePrimitive.Value.Props): React.ReactElement {
  return <AutocompletePrimitive.Value data-slot="autocomplete-value" {...props} />
}

export function AutocompleteList({
  className,
  ...props
}: AutocompletePrimitive.List.Props): React.ReactElement {
  return (
    <ScrollArea orientation="vertical" scrollFade scrollbarGutter>
      <AutocompletePrimitive.List
        className={cn('a63-Autocomplete-list', className)}
        data-slot="autocomplete-list"
        {...props}
      />
    </ScrollArea>
  )
}

/** Empties the query: the group's in-field button (InputGroupButton). */
export function AutocompleteClear({
  children,
  ...props
}: AutocompletePrimitive.Clear.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Clear
      data-slot="autocomplete-clear"
      render={<InputGroupButton size="icon-xs" />}
      {...props}
    >
      {children ?? <CloseIcon />}
    </AutocompletePrimitive.Clear>
  )
}

export function AutocompleteStatus({
  className,
  ...props
}: AutocompletePrimitive.Status.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Status
      className={cn('a63-Autocomplete-status', className)}
      data-slot="autocomplete-status"
      {...props}
    />
  )
}

export function AutocompleteCollection({
  ...props
}: AutocompletePrimitive.Collection.Props): React.ReactElement {
  return <AutocompletePrimitive.Collection data-slot="autocomplete-collection" {...props} />
}

/** Opens the full list: the group's in-field button (InputGroupButton). */
export function AutocompleteTrigger({
  children,
  ...props
}: AutocompletePrimitive.Trigger.Props): React.ReactElement {
  return (
    <AutocompletePrimitive.Trigger
      data-slot="autocomplete-trigger"
      render={<InputGroupButton size="icon-xs" />}
      {...props}
    >
      {children}
    </AutocompletePrimitive.Trigger>
  )
}

export const useAutocompleteFilter: typeof AutocompletePrimitive.useFilter =
  AutocompletePrimitive.useFilter

export { AutocompletePrimitive }
