'use client'

import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu'
import type { MenuTone } from '@atom63/ui-foundation'
import * as React from 'react'

import { cn } from '../../lib/cn'
import { type ShortcutTextProps, useShortcutText } from '../../lib/shortcut-text'
import { MenuToneContext, menuToneAttribute } from '../../lib/menu-tone'
import { usePortalContainer } from '../portal-container'

/*
 * ContextMenu — a right-click / long-press actionable menu popup (Base UI
 * ContextMenu). The popup is the OVERLAY archetype: elevation reads the
 * --a63-overlay-shadow lever; bg (--a63-surface-overlay), border
 * (--a63-border-subtle), radius (--radius-lg), stacking (--z-layer-menu) and
 * entrance motion (--a63-control-feedback-*) resolve from semantics/foundation
 * at the use-site, so the 4 themes restyle it for free. It shares the
 * a63-Menu-* item/label/separator vocabulary with DropdownMenu.
 *
 * Faithful to prod @atom63/ui: same parts (Root/Trigger/Group/Portal/Sub/
 * RadioGroup/Content/Item/SubTrigger/SubContent/CheckboxItem/RadioItem/Label/
 * Separator/Shortcut) + the same extra props (Item `inset`/`variant`, Content
 * side/sideOffset/collisionPadding, Label `inset`, SubTrigger `inset`). The
 * prod trigger slot helper (splitTriggerSlotProps/asChild) is replaced by Base
 * UI's native `render` prop; ContextMenuLabel is a plain element (not
 * Menu.GroupLabel) so it works standalone, matching the DropdownMenu DS
 * convention — pair it with ContextMenuGroup + render when you need
 * aria-labelledby wiring.
 */

/** The trigger element, so `ContextMenuContent anchor="trigger"` can place the popup against it. */
const ContextMenuTriggerElementContext =
  React.createContext<React.RefObject<Element | null> | null>(null)

export function ContextMenu(props: ContextMenuPrimitive.Root.Props): React.ReactElement {
  const triggerRef = React.useRef<Element | null>(null)
  return (
    <ContextMenuTriggerElementContext.Provider value={triggerRef}>
      <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />
    </ContextMenuTriggerElementContext.Provider>
  )
}

function CheckIcon() {
  return (
    <svg aria-hidden fill="none" height="14" viewBox="0 0 16 16" width="14">
      <path
        d="m3.5 8.5 3 3 6-7"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
      />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg aria-hidden fill="none" height="14" viewBox="0 0 16 16" width="14">
      <path
        d="m6 4 4 4-4 4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
    </svg>
  )
}

export function ContextMenuTrigger({
  className,
  ref,
  ...props
}: ContextMenuPrimitive.Trigger.Props): React.ReactElement {
  const triggerRef = React.useContext(ContextMenuTriggerElementContext)
  const mergedRef = React.useCallback(
    (element: HTMLDivElement | null) => {
      if (triggerRef) triggerRef.current = element
      if (typeof ref === 'function') return ref(element)
      if (ref) ref.current = element
      return undefined
    },
    [ref, triggerRef]
  )
  return (
    <ContextMenuPrimitive.Trigger
      className={cn('a63-Menu-trigger', className)}
      data-slot="context-menu-trigger"
      ref={mergedRef}
      {...props}
    />
  )
}

export function ContextMenuGroup(props: ContextMenuPrimitive.Group.Props): React.ReactElement {
  return <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />
}

export function ContextMenuPortal(props: ContextMenuPrimitive.Portal.Props): React.ReactElement {
  const { container, ...portalProps } = props
  const contextPortalContainer = usePortalContainer()
  return (
    <ContextMenuPrimitive.Portal
      container={container ?? contextPortalContainer}
      data-slot="context-menu-portal"
      {...portalProps}
    />
  )
}

export function ContextMenuSub(props: ContextMenuPrimitive.SubmenuRoot.Props): React.ReactElement {
  return <ContextMenuPrimitive.SubmenuRoot data-slot="context-menu-sub" {...props} />
}

export function ContextMenuRadioGroup(
  props: ContextMenuPrimitive.RadioGroup.Props
): React.ReactElement {
  return <ContextMenuPrimitive.RadioGroup data-slot="context-menu-radio-group" {...props} />
}

export interface ContextMenuContentProps extends ContextMenuPrimitive.Popup.Props {
  /** Where the popup opens: at the `pointer` (default), or against the `trigger` element, like a
   *  dock item or a toolbar button whose menu should sit beside it rather than under the cursor. */
  anchor?: 'pointer' | 'trigger'
  /** How the popup lines up with the trigger when `anchor="trigger"`. */
  align?: ContextMenuPrimitive.Positioner.Props['align']
  collisionPadding?: ContextMenuPrimitive.Positioner.Props['collisionPadding']
  portalProps?: ContextMenuPrimitive.Portal.Props
  side?: ContextMenuPrimitive.Positioner.Props['side']
  sideOffset?: ContextMenuPrimitive.Positioner.Props['sideOffset']
  /** The highlight tone of the rows: `neutral` (default) or `accent`. A submenu takes its parent's tone unless it sets its own. */
  tone?: MenuTone
}

export function ContextMenuContent({
  align,
  anchor = 'pointer',
  children,
  className,
  collisionPadding,
  portalProps,
  side,
  sideOffset = 4,
  tone,
  ...props
}: ContextMenuContentProps): React.ReactElement {
  const inheritedTone = React.useContext(MenuToneContext)
  const resolvedTone = tone ?? inheritedTone
  const triggerRef = React.useContext(ContextMenuTriggerElementContext)
  return (
    <ContextMenuPortal {...portalProps}>
      <ContextMenuPrimitive.Positioner
        align={align}
        anchor={anchor === 'trigger' ? (triggerRef ?? undefined) : undefined}
        className="a63-Menu-positioner"
        collisionPadding={collisionPadding}
        data-anchor={anchor}
        data-slot="context-menu-positioner"
        side={side}
        sideOffset={sideOffset}
      >
        <ContextMenuPrimitive.Popup
          className={cn('a63-Menu-popup', className)}
          data-slot="context-menu-content"
          data-tone={menuToneAttribute(resolvedTone)}
          {...props}
        >
          <MenuToneContext.Provider value={resolvedTone}>{children}</MenuToneContext.Provider>
        </ContextMenuPrimitive.Popup>
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPortal>
  )
}

export interface ContextMenuItemProps extends ContextMenuPrimitive.Item.Props {
  inset?: boolean
  variant?: 'default' | 'destructive'
}

export function ContextMenuItem({
  className,
  inset,
  variant = 'default',
  ...props
}: ContextMenuItemProps): React.ReactElement {
  return (
    <ContextMenuPrimitive.Item
      className={cn('a63-Menu-item', className)}
      data-inset={inset ? '' : undefined}
      data-slot="context-menu-item"
      data-variant={variant}
      {...props}
    />
  )
}

export interface ContextMenuSubTriggerProps extends ContextMenuPrimitive.SubmenuTrigger.Props {
  inset?: boolean
  /** Replaces the chevron that marks a submenu (a chevron by default). A replacement
   *  does not mirror under `dir="rtl"` unless it carries its own mirroring. */
  icon?: React.ReactNode
}

export function ContextMenuSubTrigger({
  children,
  className,
  icon,
  inset,
  ...props
}: ContextMenuSubTriggerProps): React.ReactElement {
  return (
    <ContextMenuPrimitive.SubmenuTrigger
      className={cn('a63-Menu-item a63-Menu-sub-trigger', className)}
      data-inset={inset ? '' : undefined}
      data-slot="context-menu-sub-trigger"
      {...props}
    >
      {children}
      <span className="a63-Menu-sub-icon" aria-hidden>
        {icon ?? <ChevronRightIcon />}
      </span>
    </ContextMenuPrimitive.SubmenuTrigger>
  )
}

export interface ContextMenuSubContentProps extends ContextMenuPrimitive.Popup.Props {
  portalProps?: ContextMenuPrimitive.Portal.Props
  sideOffset?: ContextMenuPrimitive.Positioner.Props['sideOffset']
  /** The highlight tone of the rows: `neutral` (default) or `accent`. A submenu takes its parent's tone unless it sets its own. */
  tone?: MenuTone
}

export function ContextMenuSubContent({
  children,
  className,
  portalProps,
  sideOffset = 6,
  tone,
  ...props
}: ContextMenuSubContentProps): React.ReactElement {
  const inheritedTone = React.useContext(MenuToneContext)
  const resolvedTone = tone ?? inheritedTone
  return (
    <ContextMenuPortal {...portalProps}>
      <ContextMenuPrimitive.Positioner
        className="a63-Menu-positioner"
        data-slot="context-menu-sub-positioner"
        sideOffset={sideOffset}
      >
        <ContextMenuPrimitive.Popup
          className={cn('a63-Menu-popup', className)}
          data-slot="context-menu-sub-content"
          data-tone={menuToneAttribute(resolvedTone)}
          {...props}
        >
          <MenuToneContext.Provider value={resolvedTone}>{children}</MenuToneContext.Provider>
        </ContextMenuPrimitive.Popup>
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPortal>
  )
}

export interface ContextMenuCheckboxItemProps extends ContextMenuPrimitive.CheckboxItem.Props {
  /** Replaces the check that marks the item as on (a check by default). */
  indicatorIcon?: React.ReactNode
}

export function ContextMenuCheckboxItem({
  checked,
  children,
  className,
  indicatorIcon,
  ...props
}: ContextMenuCheckboxItemProps): React.ReactElement {
  return (
    <ContextMenuPrimitive.CheckboxItem
      checked={checked}
      className={cn('a63-Menu-item a63-Menu-item--indicator', className)}
      data-slot="context-menu-checkbox-item"
      {...props}
    >
      <span className="a63-Menu-item-indicator" data-slot="context-menu-item-indicator">
        <ContextMenuPrimitive.CheckboxItemIndicator>
          {indicatorIcon ?? <CheckIcon />}
        </ContextMenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  )
}

export interface ContextMenuRadioItemProps extends ContextMenuPrimitive.RadioItem.Props {
  /** Replaces the check that marks the item as on (a check by default). */
  indicatorIcon?: React.ReactNode
}

export function ContextMenuRadioItem({
  children,
  className,
  indicatorIcon,
  ...props
}: ContextMenuRadioItemProps): React.ReactElement {
  return (
    <ContextMenuPrimitive.RadioItem
      className={cn('a63-Menu-item a63-Menu-item--indicator', className)}
      data-slot="context-menu-radio-item"
      {...props}
    >
      <span className="a63-Menu-item-indicator" data-slot="context-menu-item-indicator">
        <ContextMenuPrimitive.RadioItemIndicator>
          {indicatorIcon ?? <CheckIcon />}
        </ContextMenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.RadioItem>
  )
}

export interface ContextMenuLabelProps extends React.ComponentProps<'div'> {
  inset?: boolean
}

/*
 * A standalone menu label (section header). Rendered as a plain element rather
 * than Base UI's ContextMenu.GroupLabel so it can be used without a surrounding
 * <ContextMenuGroup> — matching the DropdownMenu DS convention. Pair it with a
 * ContextMenuGroup + render prop when you need group aria-labelledby wiring.
 */
export function ContextMenuLabel({
  className,
  inset,
  ...props
}: ContextMenuLabelProps): React.ReactElement {
  return (
    <div
      className={cn('a63-Menu-label', className)}
      data-inset={inset ? '' : undefined}
      data-slot="context-menu-label"
      {...props}
    />
  )
}

export function ContextMenuSeparator({
  className,
  ...props
}: ContextMenuPrimitive.Separator.Props): React.ReactElement {
  return (
    <ContextMenuPrimitive.Separator
      className={cn('a63-Menu-separator', className)}
      data-slot="context-menu-separator"
      {...props}
    />
  )
}

export function ContextMenuShortcut({
  children,
  className,
  keys,
  ...props
}: React.ComponentProps<'span'> & ShortcutTextProps): React.ReactElement | null {
  const content = useShortcutText(keys, children)
  if (keys !== undefined && content === null) return null
  return (
    <span
      className={cn('a63-Menu-shortcut', className)}
      data-slot="context-menu-shortcut"
      {...props}
    >
      {content}
    </span>
  )
}
