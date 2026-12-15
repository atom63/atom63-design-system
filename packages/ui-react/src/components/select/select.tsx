'use client'

import {
  type MenuTone,
  type MenuToneAlias,
  type SelectSize,
  type SelectVariant,
  selectContract,
} from '@atom63/ui-foundation'
import { Select as SelectPrimitive } from '@base-ui/react/select'
import { Check, ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../../lib/cn'
import { menuToneAttribute, resolveMenuTone } from '../../lib/menu-tone'
import { useOpenChangeOnce } from '../../lib/open-change-once'
import { usePortalContainer } from '../portal-container'

/** The select root (Base UI's), reporting each open change once. */
export function Select<Value, Multiple extends boolean | undefined = false>(
  props: SelectPrimitive.Root.Props<Value, Multiple>
): React.ReactElement {
  return <SelectPrimitive.Root {...props} {...useOpenChangeOnce(props)} />
}

/**
 * Visual shell for `SelectTrigger`. Reuse for popovers or other controls that
 * should match select triggers (e.g. filter bars). Mirrors prod's
 * `selectTriggerDefaultClassName` export, expressed as the DS recipe class.
 */
export const selectTriggerDefaultClassName = 'a63-Select-trigger'

export type SelectTriggerProps = SelectPrimitive.Trigger.Props & {
  size?: SelectSize
  /** Draws the danger edge and sets `aria-invalid`, as `Input`'s `invalid` does.
   *  `aria-invalid` on its own draws the same state. */
  invalid?: boolean
  /** Replaces the open indicator (lucide ChevronsUpDown by default). */
  icon?: React.ReactNode
  /**
   * `ghost` draws no box at rest and a ghost button's fill on hover, for a trigger that stands
   * in a title or a breadcrumb (size `lg` for a title). `default` is the field.
   */
  variant?: SelectVariant
}

/* Base UI Select 1.6 opens only on Enter, Space and the arrow keys. The APG
 * select-only combobox also opens on Home and End, at the first or last option:
 * open with Down Arrow, then send Home or End to the option that takes focus. */
function openAtEdge(trigger: HTMLElement, edge: 'Home' | 'End'): void {
  const send = (target: Element, key: string) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key }))
  send(trigger, 'ArrowDown')
  const doc = trigger.ownerDocument
  let frames = 0
  const moveToEdge = () => {
    const option = doc.activeElement?.closest('[role="option"]')
    if (option) {
      send(option, edge)
    } else if (++frames < 30) {
      requestAnimationFrame(moveToEdge)
    }
  }
  requestAnimationFrame(moveToEdge)
}

/**
 * The classes of Select's trigger recipe, for a field drawn as this trigger that is not a Select
 * (DatePicker). Module scope keeps them out of the part-placement lint data, which reads the class
 * names inside each component's body.
 */
export const selectTriggerRecipe = {
  icon: 'a63-Select-icon',
  trigger: 'a63-Select-trigger',
  value: 'a63-Select-value',
} as const

export function SelectTrigger({
  'aria-invalid': ariaInvalid,
  children,
  className,
  icon,
  invalid = false,
  onKeyDown,
  size = selectContract.defaultSize,
  variant = selectContract.defaultVariant,
  ...props
}: SelectTriggerProps): React.ReactElement {
  const isInvalid = invalid || ariaInvalid === true || ariaInvalid === 'true'
  return (
    <SelectPrimitive.Trigger
      aria-invalid={isInvalid ? true : ariaInvalid}
      className={cn(selectTriggerDefaultClassName, className)}
      data-size={size}
      data-slot="select-trigger"
      data-variant={variant}
      {...(isInvalid ? { 'data-invalid': '' } : null)}
      onKeyDown={event => {
        onKeyDown?.(event)
        const trigger = event.currentTarget
        const closed = trigger.getAttribute('aria-expanded') !== 'true'
        if (event.defaultPrevented || !closed || (event.key !== 'Home' && event.key !== 'End')) {
          return
        }
        event.preventDefault()
        openAtEdge(trigger, event.key)
      }}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="a63-Select-icon" data-slot="select-icon">
        {icon ?? <ChevronsUpDown aria-hidden="true" />}
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

export function SelectValue({
  className,
  ...props
}: SelectPrimitive.Value.Props): React.ReactElement {
  return (
    <SelectPrimitive.Value
      className={cn('a63-Select-value', className)}
      data-slot="select-value"
      {...props}
    />
  )
}

export interface SelectPopupProps extends SelectPrimitive.Popup.Props {
  listClassName?: string
  portalContainer?: SelectPrimitive.Portal.Props['container']
  sideOffset?: SelectPrimitive.Positioner.Props['sideOffset']
  alignItemWithTrigger?: SelectPrimitive.Positioner.Props['alignItemWithTrigger']
  /** Replace the scroll arrows' icons (lucide ChevronUp and ChevronDown by default). */
  scrollUpIcon?: React.ReactNode
  scrollDownIcon?: React.ReactNode
  /** The highlight tone of the rows: `neutral` (default) or `accent`. */
  tone?: MenuTone | MenuToneAlias
}

export function SelectPopup({
  children,
  className,
  listClassName,
  onKeyDown,
  portalContainer,
  sideOffset = 4,
  alignItemWithTrigger = true,
  scrollUpIcon,
  scrollDownIcon,
  tone,
  ...props
}: SelectPopupProps): React.ReactElement {
  const contextPortalContainer = usePortalContainer()
  const container = portalContainer ?? contextPortalContainer

  return (
    <SelectPrimitive.Portal container={container}>
      <SelectPrimitive.Positioner
        alignItemWithTrigger={alignItemWithTrigger}
        className="a63-Select-positioner"
        data-slot="select-positioner"
        sideOffset={sideOffset}
      >
        <SelectPrimitive.Popup
          className={cn('a63-Select-popup', className)}
          data-slot="select-popup"
          onKeyDown={event => {
            onKeyDown?.(event)
            // APG select-only combobox: Tab and Alt + Up Arrow select the focused
            // option; Base UI 1.6 closes on Tab and treats Alt + Up as Up.
            const option = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]')
            if (event.defaultPrevented || !option || option.hasAttribute('data-disabled')) {
              return
            }
            if (event.key === 'Tab') {
              option.click()
            } else if (event.key === 'ArrowUp' && event.altKey) {
              event.preventDefault()
              event.preventBaseUIHandler()
              option.click()
            }
          }}
          {...props}
        >
          <SelectPrimitive.ScrollUpArrow
            className="a63-Select-scroll-arrow"
            data-slot="select-scroll-up-arrow"
          >
            {scrollUpIcon ?? <ChevronUp aria-hidden="true" />}
          </SelectPrimitive.ScrollUpArrow>
          {/* Menu chrome on the surface — scroll arrows sit outside the plate. */}
          <div
            className="a63-Select-surface a63-Menu-popup"
            data-slot="select-surface"
            data-tone={menuToneAttribute(resolveMenuTone(tone, 'neutral'))}
          >
            <SelectPrimitive.List
              className={cn('a63-Select-list', listClassName)}
              data-slot="select-list"
            >
              {children}
            </SelectPrimitive.List>
          </div>
          <SelectPrimitive.ScrollDownArrow
            className="a63-Select-scroll-arrow"
            data-slot="select-scroll-down-arrow"
          >
            {scrollDownIcon ?? <ChevronDown aria-hidden="true" />}
          </SelectPrimitive.ScrollDownArrow>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

export interface SelectItemProps extends SelectPrimitive.Item.Props {
  /** Replaces the selected-item check (lucide Check by default). */
  indicatorIcon?: React.ReactNode
}

export function SelectItem({
  children,
  className,
  indicatorIcon,
  ...props
}: SelectItemProps): React.ReactElement {
  return (
    <SelectPrimitive.Item
      className={cn('a63-Menu-item', 'a63-Select-item', className)}
      data-slot="select-item"
      {...props}
    >
      <SelectPrimitive.ItemIndicator
        className="a63-Select-item-indicator"
        data-slot="select-item-indicator"
      >
        {indicatorIcon ?? <Check aria-hidden="true" />}
      </SelectPrimitive.ItemIndicator>
      <SelectPrimitive.ItemText className="a63-Select-item-text" data-slot="select-item-text">
        {children}
      </SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

export function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props): React.ReactElement {
  // A listbox may own only options and groups, so a separator role inside the
  // popup fails axe (aria-required-children). The rule is drawn for sight only.
  return (
    <SelectPrimitive.Separator
      aria-orientation={undefined}
      className={cn('a63-Menu-separator', 'a63-Select-separator', className)}
      data-slot="select-separator"
      role="none"
      {...props}
    />
  )
}

export function SelectGroup(props: SelectPrimitive.Group.Props): React.ReactElement {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />
}

export function SelectGroupLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props): React.ReactElement {
  return (
    <SelectPrimitive.GroupLabel
      className={cn('a63-Menu-label', 'a63-Select-group-label', className)}
      data-slot="select-group-label"
      {...props}
    />
  )
}

/** Alias matching prod's `SelectContent` import name. */
export const SelectContent = SelectPopup
