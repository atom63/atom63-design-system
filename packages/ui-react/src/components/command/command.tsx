'use client'

import { Autocomplete as AutocompletePrimitive } from '@base-ui/react/autocomplete'
import { Dialog as CommandDialogPrimitive } from '@base-ui/react/dialog'
import * as React from 'react'

import { cn } from '../../lib/cn'
import { type ShortcutTextProps, useShortcutText } from '../../lib/shortcut-text'
import { useUILabels } from '../../labels'
import { usePortalContainer } from '../portal-container'
import { ScrollArea } from '../scroll-area/scroll-area'

/*
 * Command — a command palette. Faithful port of prod @atom63/ui command.tsx: the
 * interactive list is Base UI's Autocomplete (inline + always-open, so it filters
 * the `items` prop as you type), presented inside a Base UI Dialog for the modal
 * (⌘K) shell. Every part the app uses is kept with the same name + props:
 * Command / CommandInput / CommandList / CommandEmpty / CommandGroup /
 * CommandGroupLabel / CommandItem / CommandCollection / CommandSeparator /
 * CommandShortcut / CommandFooter / CommandPanel + the dialog parts
 * CommandDialog / CommandDialogTrigger / CommandDialogPopup.
 *
 * Chrome is restyled from prod's Tailwind to a63-Command-* classes reading a63
 * tokens (the popup + panel are OVERLAY surfaces, the scrim reads --z-layer-scrim).
 * Prod's `startAddon={<Icons.search/>}` is replaced with an inline search glyph to
 * keep the DS renderer icon-free. No new tokens.
 */

// ── Dialog shell ─────────────────────────────────────────────────────────

/*
 * Base UI hides the rest of the page while a modal dialog is open but does not
 * set aria-modal, which the APG requires, and its Popup does not see the root's
 * `modal` prop. The root passes it down here, as Dialog does.
 */
const CommandDialogModalContext =
  React.createContext<CommandDialogPrimitive.Root.Props['modal']>(true)

export function CommandDialog<Payload>(
  props: CommandDialogPrimitive.Root.Props<Payload>
): React.ReactElement {
  return (
    <CommandDialogModalContext.Provider value={props.modal ?? true}>
      <CommandDialogPrimitive.Root {...props} />
    </CommandDialogModalContext.Provider>
  )
}

export function CommandDialogPortal(
  props: CommandDialogPrimitive.Portal.Props
): React.ReactElement {
  const { container, ...portalProps } = props
  const contextPortalContainer = usePortalContainer()
  return (
    <CommandDialogPrimitive.Portal
      container={container ?? contextPortalContainer}
      {...portalProps}
    />
  )
}

// Handle factory for programmatically opening the ⌘K dialog (faithful port of prod).
export const CommandCreateHandle = CommandDialogPrimitive.createHandle

export function CommandDialogTrigger(
  props: CommandDialogPrimitive.Trigger.Props
): React.ReactElement {
  return <CommandDialogPrimitive.Trigger data-slot="command-dialog-trigger" {...props} />
}

export function CommandDialogBackdrop({
  className,
  ...props
}: CommandDialogPrimitive.Backdrop.Props): React.ReactElement {
  return (
    <CommandDialogPrimitive.Backdrop
      className={cn('a63-Command-backdrop', className)}
      data-slot="command-dialog-backdrop"
      {...props}
    />
  )
}

export function CommandDialogViewport({
  className,
  ...props
}: CommandDialogPrimitive.Viewport.Props): React.ReactElement {
  return (
    <CommandDialogPrimitive.Viewport
      className={cn('a63-Command-viewport', className)}
      data-slot="command-dialog-viewport"
      {...props}
    />
  )
}

export type CommandDialogPopupProps = Omit<CommandDialogPrimitive.Popup.Props, 'title'> & {
  /**
   * The dialog's accessible name, read by screen readers and not shown.
   * Ignored when you pass `aria-label` or `aria-labelledby`.
   */
  title?: React.ReactNode
}

export function CommandDialogPopup({
  className,
  children,
  title = 'Command palette',
  ...props
}: CommandDialogPopupProps): React.ReactElement {
  const namedByCaller = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined
  const modal = React.useContext(CommandDialogModalContext)
  return (
    <CommandDialogPortal>
      {modal === false ? null : <CommandDialogBackdrop />}
      <CommandDialogViewport data-modal={modal === false ? 'false' : undefined}>
        <CommandDialogPrimitive.Popup
          aria-modal={modal === false ? undefined : true}
          className={cn('a63-Command-popup', className)}
          data-slot="command-dialog-popup"
          {...props}
        >
          {namedByCaller ? null : (
            <CommandDialogPrimitive.Title
              className="a63-Command-sr-only"
              data-slot="command-dialog-title"
            >
              {title}
            </CommandDialogPrimitive.Title>
          )}
          {children}
        </CommandDialogPrimitive.Popup>
      </CommandDialogViewport>
    </CommandDialogPortal>
  )
}

// ── Autocomplete-backed palette ──────────────────────────────────────────
export function Command({
  autoHighlight = 'always',
  keepHighlight = true,
  ...props
}: React.ComponentProps<typeof AutocompletePrimitive.Root>): React.ReactElement {
  return (
    <AutocompletePrimitive.Root
      autoHighlight={autoHighlight}
      data-slot="command"
      inline
      keepHighlight={keepHighlight}
      open
      {...props}
    />
  )
}

function SearchIcon() {
  return (
    <svg aria-hidden fill="none" height="18" viewBox="0 0 24 24" width="18">
      <path
        d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-3.5-3.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.75"
      />
    </svg>
  )
}

export type CommandInputProps = React.ComponentProps<typeof AutocompletePrimitive.Input> & {
  /** Content after the field, such as a `Kbd` shortcut hint or a clear button. */
  endAddon?: React.ReactNode
  /** Replaces the built-in search icon. Pass `null` to show none. */
  icon?: React.ReactNode
  /**
   * The field's accessible name; the placeholder alone does not name it.
   * Ignored when you pass `aria-label` or `aria-labelledby`.
   */
  label?: string
}

export function CommandInput({
  className,
  endAddon,
  icon = <SearchIcon />,
  label,
  placeholder,
  ...props
}: CommandInputProps): React.ReactElement {
  const labels = useUILabels()
  const namedByCaller = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined
  return (
    <div className="a63-Command-input-wrapper" data-slot="command-input-wrapper">
      {icon ? (
        <span aria-hidden className="a63-Command-input-icon">
          {icon}
        </span>
      ) : null}
      <AutocompletePrimitive.Input
        // The list is inline and always open (see Command), so the combobox is
        // always expanded; ARIA requires the attribute on role="combobox".
        aria-expanded
        aria-label={namedByCaller ? undefined : (label ?? labels.searchCommands)}
        autoFocus
        className={cn('a63-Command-input', className)}
        data-slot="command-input"
        placeholder={placeholder}
        {...props}
      />
      {endAddon ? (
        <span className="a63-Command-input-end" data-slot="command-input-end">
          {endAddon}
        </span>
      ) : null}
    </div>
  )
}

export type CommandSearchFieldProps = Omit<
  React.ComponentProps<'input'>,
  'defaultValue' | 'type' | 'value'
> &
  Pick<CommandInputProps, 'endAddon' | 'icon'> & {
    /** The field's accessible name; the placeholder alone does not name it. */
    label: string
    defaultValue?: string
    value?: string
  }

/**
 * The palette's field on its own, to lead a panel that is not a command list, such as a grid of apps
 * on a glass Card. It has no box and no focus ring: focus it when the panel opens, so the caret
 * shows where typing goes. On a page, use SearchField.
 */
export function CommandSearchField({
  autoComplete = 'off',
  className,
  endAddon,
  icon = <SearchIcon />,
  label,
  spellCheck = false,
  ...props
}: CommandSearchFieldProps): React.ReactElement {
  return (
    <div className="a63-Command-input-wrapper" data-slot="command-search-field">
      {icon ? (
        <span aria-hidden className="a63-Command-input-icon">
          {icon}
        </span>
      ) : null}
      <input
        aria-label={label}
        autoComplete={autoComplete}
        className={cn('a63-Command-input', className)}
        data-slot="command-input"
        enterKeyHint="search"
        role="searchbox"
        spellCheck={spellCheck}
        type="text"
        {...props}
      />
      {endAddon ? (
        <span className="a63-Command-input-end" data-slot="command-input-end">
          {endAddon}
        </span>
      ) : null}
    </div>
  )
}

export function CommandPanel({
  className,
  children,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <ScrollArea
      className={cn('a63-Command-panel', className)}
      data-slot="command-panel"
      orientation="vertical"
      scrollFade
      showScrollbarOnHover
      {...props}
    >
      {children}
    </ScrollArea>
  )
}

export function CommandList({
  className,
  ...props
}: React.ComponentProps<typeof AutocompletePrimitive.List>): React.ReactElement {
  return (
    <AutocompletePrimitive.List
      className={cn('a63-Command-list', className)}
      data-slot="command-list"
      {...props}
    />
  )
}

export function CommandEmpty({
  className,
  ...props
}: React.ComponentProps<typeof AutocompletePrimitive.Empty>): React.ReactElement {
  return (
    <AutocompletePrimitive.Empty
      className={cn('a63-Command-empty', className)}
      data-slot="command-empty"
      {...props}
    />
  )
}

export function CommandGroup({
  className,
  ...props
}: React.ComponentProps<typeof AutocompletePrimitive.Group>): React.ReactElement {
  return (
    <AutocompletePrimitive.Group
      className={cn('a63-Command-group', className)}
      data-slot="command-group"
      {...props}
    />
  )
}

export function CommandGroupLabel({
  className,
  ...props
}: React.ComponentProps<typeof AutocompletePrimitive.GroupLabel>): React.ReactElement {
  return (
    <AutocompletePrimitive.GroupLabel
      className={cn('a63-Command-group-label', className)}
      data-slot="command-group-label"
      {...props}
    />
  )
}

export function CommandCollection({
  ...props
}: React.ComponentProps<typeof AutocompletePrimitive.Collection>): React.ReactElement {
  return <AutocompletePrimitive.Collection data-slot="command-collection" {...props} />
}

export function CommandItem({
  className,
  ...props
}: React.ComponentProps<typeof AutocompletePrimitive.Item>): React.ReactElement {
  return (
    <AutocompletePrimitive.Item
      className={cn('a63-Command-item', className)}
      data-slot="command-item"
      {...props}
    />
  )
}

export function CommandSeparator({
  className,
  ...props
}: React.ComponentProps<typeof AutocompletePrimitive.Separator>): React.ReactElement {
  return (
    <AutocompletePrimitive.Separator
      className={cn('a63-Command-separator', className)}
      data-slot="command-separator"
      // A listbox may only own options and groups; the rule is visual only, so it
      // leaves the accessibility tree (and drops the separator's orientation).
      aria-orientation={undefined}
      role="presentation"
      {...props}
    />
  )
}

export function CommandShortcut({
  children,
  className,
  keys,
  ...props
}: React.ComponentProps<'kbd'> & ShortcutTextProps): React.ReactElement | null {
  const content = useShortcutText(keys, children)
  if (keys !== undefined && content === null) return null
  return (
    <kbd className={cn('a63-Command-shortcut', className)} data-slot="command-shortcut" {...props}>
      {content}
    </kbd>
  )
}

export function CommandFooter({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div className={cn('a63-Command-footer', className)} data-slot="command-footer" {...props} />
  )
}
