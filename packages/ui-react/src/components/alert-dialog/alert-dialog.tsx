'use client'

import type {
  AlertDialogSize,
  AlertDialogSizeAlias,
  AlertDialogVariant,
  AlertDialogVariantAlias,
} from '@atom63/ui-foundation'
import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import * as React from 'react'
import { cn } from '../../lib/cn'
import { usePortalContainer } from '../portal-container'
import { Button, type ButtonProps } from '../button'

/*
 * AlertDialog — a modal confirmation overlay (Base UI AlertDialog). Like Dialog
 * it is the OVERLAY archetype in its centered/modal form (raised overlay
 * surface + backdrop scrim reading --z-layer-scrim / --z-layer-modal), but it
 * is dismiss-guarded (no outside-press / Escape close) and its Action/Cancel
 * are the two footer buttons.
 *
 * Faithful to prod @atom63/ui: same parts (Root/Portal/Trigger/Backdrop/
 * Viewport/Popup/Header/Footer/Media/Title/Description/Close/Action/Cancel) +
 * aliases (AlertDialogOverlay = Backdrop, AlertDialogContent = Popup) and the
 * AlertDialogCreateHandle re-export. Popup keeps its `size` (deprecated),
 * `variant`, `bottomStickOnMobile`, `portalProps` props; Footer its `variant`.
 * The prod trigger slot helper (splitTriggerSlotProps/asChild) is replaced by
 * Base UI's native `render` prop, and the prod Action/Cancel `<Button asChild>`
 * wrapper is replaced by `render={<Button …/>}`.
 */

export const AlertDialogCreateHandle: typeof AlertDialogPrimitive.createHandle =
  AlertDialogPrimitive.createHandle

/** The element a contained alert dialog renders into, from `AlertDialog`'s `container`. */
const AlertDialogContainerContext = React.createContext<NonNullable<
  AlertDialogPrimitive.Portal.Props['container']
> | null>(null)

export type AlertDialogProps<Payload = unknown> = AlertDialogPrimitive.Root.Props<Payload> & {
  /**
   * Contain the alert dialog in this element instead of the page: the backdrop and popup
   * cover only the element (give it a containing block, such as `position: relative`, and
   * `isolation: isolate`), focus stays trapped in the popup, and the page keeps its scroll
   * and stays in reach, so the popup does not claim `aria-modal`. Use it for a confirmation
   * that belongs to one region, such as a chat panel, instead of composing parts inside
   * another popup: the parts are styled only inside `AlertDialogPopup`.
   */
  container?: AlertDialogPrimitive.Portal.Props['container']
}

export function AlertDialog<Payload = unknown>({
  container,
  ...props
}: AlertDialogProps<Payload>): React.ReactElement {
  if (container == null) {
    return <AlertDialogPrimitive.Root {...props} />
  }
  /* Base UI's alert dialog root is always modal, which locks the page's scroll and
     hides the page from assistive technology. A contained one is the dialog root with
     focus trapped and outside presses ignored, which is what an alert dialog is,
     scoped to its container. */
  return (
    <AlertDialogContainerContext value={container}>
      <DialogPrimitive.Root {...props} disablePointerDismissal modal="trap-focus" />
    </AlertDialogContainerContext>
  )
}

export function AlertDialogPortal(props: AlertDialogPrimitive.Portal.Props): React.ReactElement {
  const { container, ...portalProps } = props
  const contextPortalContainer = usePortalContainer()
  const contained = React.use(AlertDialogContainerContext)
  return (
    <AlertDialogPrimitive.Portal
      container={container ?? contained ?? contextPortalContainer}
      /* In a container the portal's element is a child of the host's layout;
         `display: contents` keeps it from adding a box there. */
      data-contained={contained === null ? undefined : ''}
      data-slot="alert-dialog-portal"
      {...portalProps}
    />
  )
}

export function AlertDialogTrigger({
  className,
  ...props
}: AlertDialogPrimitive.Trigger.Props): React.ReactElement {
  return (
    <AlertDialogPrimitive.Trigger
      className={cn('a63-AlertDialog-trigger', className)}
      data-slot="alert-dialog-trigger"
      {...props}
    />
  )
}

export function AlertDialogBackdrop({
  className,
  ...props
}: AlertDialogPrimitive.Backdrop.Props): React.ReactElement {
  const contained = React.use(AlertDialogContainerContext) !== null
  return (
    <AlertDialogPrimitive.Backdrop
      className={cn('a63-AlertDialog-backdrop', className)}
      data-contained={contained ? '' : undefined}
      data-slot="alert-dialog-backdrop"
      {...props}
    />
  )
}

export function AlertDialogViewport({
  className,
  ...props
}: AlertDialogPrimitive.Viewport.Props): React.ReactElement {
  const contained = React.use(AlertDialogContainerContext) !== null
  return (
    <AlertDialogPrimitive.Viewport
      className={cn('a63-AlertDialog-viewport', className)}
      data-contained={contained ? '' : undefined}
      data-slot="alert-dialog-viewport"
      {...props}
    />
  )
}

export function AlertDialogPopup({
  className,
  bottomStickOnMobile,
  portalProps,
  size = 'md',
  variant = 'default',
  ...props
}: AlertDialogPrimitive.Popup.Props & {
  /** Stick to the bottom edge on a phone. Defaults to true, and to false in a `container`. */
  bottomStickOnMobile?: boolean
  portalProps?: AlertDialogPrimitive.Portal.Props
  /**
   * @deprecated Use `className` (e.g. `max-w-sm`) instead. Kept for existing call sites;
   * `'default'` is the earlier name of `'md'`.
   */
  size?: AlertDialogSize | AlertDialogSizeAlias
  /** The tone of the media chip. `'destructive'` is a deprecated alias of `'error'`. */
  variant?: AlertDialogVariant | AlertDialogVariantAlias
}): React.ReactElement {
  const contained = React.use(AlertDialogContainerContext) !== null
  const stickBottom = bottomStickOnMobile ?? !contained
  return (
    <AlertDialogPortal {...portalProps}>
      <AlertDialogBackdrop />
      <AlertDialogViewport data-stick-bottom={stickBottom ? '' : undefined}>
        {/* A page alert dialog is modal; Base UI hides the page with aria-hidden but
            does not set aria-modal, which the APG requires. A contained one leaves
            the page in reach, so it does not claim it. Its root is the dialog root,
            so the alertdialog role is set here. */}
        <AlertDialogPrimitive.Popup
          aria-modal={contained ? undefined : true}
          className={cn('a63-AlertDialog-popup', className)}
          data-contained={contained ? '' : undefined}
          data-size={size === 'default' ? 'md' : size}
          data-slot="alert-dialog-popup"
          data-stick-bottom={stickBottom ? '' : undefined}
          role="alertdialog"
          data-variant={variant === 'destructive' ? 'error' : variant}
          {...props}
        />
      </AlertDialogViewport>
    </AlertDialogPortal>
  )
}

export function AlertDialogHeader({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div
      className={cn('a63-AlertDialog-header', className)}
      data-slot="alert-dialog-header"
      {...props}
    />
  )
}

export function AlertDialogFooter({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'div'> & {
  variant?: 'default' | 'bare'
}): React.ReactElement {
  return (
    <div
      className={cn('a63-AlertDialog-footer', className)}
      data-a63-ground={variant === 'bare' ? undefined : 'muted'}
      data-slot="alert-dialog-footer"
      data-variant={variant}
      {...props}
    />
  )
}

export function AlertDialogMedia({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return (
    <div
      className={cn('a63-AlertDialog-media', className)}
      data-slot="alert-dialog-media"
      {...props}
    />
  )
}

export function AlertDialogTitle({
  className,
  ...props
}: AlertDialogPrimitive.Title.Props): React.ReactElement {
  return (
    <AlertDialogPrimitive.Title
      className={cn('a63-AlertDialog-title', className)}
      data-slot="alert-dialog-title"
      {...props}
    />
  )
}

export function AlertDialogDescription({
  className,
  ...props
}: AlertDialogPrimitive.Description.Props): React.ReactElement {
  return (
    <AlertDialogPrimitive.Description
      className={cn('a63-AlertDialog-description', className)}
      data-slot="alert-dialog-description"
      {...props}
    />
  )
}

export function AlertDialogClose(props: AlertDialogPrimitive.Close.Props): React.ReactElement {
  return <AlertDialogPrimitive.Close data-slot="alert-dialog-close" {...props} />
}

export function AlertDialogAction({
  className,
  variant = 'default',
  size = 'md',
  ...props
}: AlertDialogPrimitive.Close.Props & Pick<ButtonProps, 'variant' | 'size'>): React.ReactElement {
  return (
    <AlertDialogPrimitive.Close
      className={cn(className)}
      data-slot="alert-dialog-action"
      render={<Button size={size} variant={variant} />}
      {...props}
    />
  )
}

export function AlertDialogCancel({
  className,
  variant = 'ghost',
  size = 'md',
  ...props
}: AlertDialogPrimitive.Close.Props & Pick<ButtonProps, 'variant' | 'size'>): React.ReactElement {
  return (
    <AlertDialogPrimitive.Close
      className={cn(className)}
      data-slot="alert-dialog-cancel"
      render={<Button size={size} variant={variant} />}
      {...props}
    />
  )
}

export {
  AlertDialogPopup as AlertDialogContent,
  AlertDialogBackdrop as AlertDialogOverlay,
  AlertDialogPrimitive,
}
