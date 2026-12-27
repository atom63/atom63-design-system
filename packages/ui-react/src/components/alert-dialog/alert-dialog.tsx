'use client'

import type {
  AlertDialogMobilePlacement,
  AlertDialogSize,
  AlertDialogVariant,
} from '@atom63/ui-foundation'
import { AlertDialog as AlertDialogPrimitive } from '@base-ui/react/alert-dialog'
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import * as React from 'react'
import { useActionFirst, useActionOrder } from '../../lib/action-order'
import { cn } from '../../lib/cn'
import { mergeRefs } from '../../lib/merge-refs'
import { usePortalContainer } from '../portal-container'
import { Button, type ButtonProps } from '../button'

/*
 * AlertDialog — a modal confirmation overlay (Base UI AlertDialog). Like Dialog
 * it is the OVERLAY archetype in its centered/modal form (raised overlay
 * surface + backdrop scrim reading --z-layer-scrim / --z-layer-modal), but it
 * is dismiss-guarded (no outside-press / Escape close) and its Action/Cancel
 * are the two footer buttons.
 *
 * The parts are named Content and Overlay, as in the other overlays; the CSS classes and data
 * slots keep Base UI's popup and backdrop.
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
   * another popup: the parts are styled only inside `AlertDialogContent`.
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

export function AlertDialogOverlay({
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

export function AlertDialogContent({
  className,
  initialFocus,
  mobilePlacement,
  portalProps,
  ref,
  size = 'md',
  variant = 'default',
  ...props
}: AlertDialogPrimitive.Popup.Props & {
  /** Where the popup sits on a phone: on the bottom edge (the default) or centred (the default in a `container`). */
  mobilePlacement?: AlertDialogMobilePlacement
  portalProps?: AlertDialogPrimitive.Portal.Props
  /** The popup width. */
  size?: AlertDialogSize
  /** The tone of the media chip. */
  variant?: AlertDialogVariant
}): React.ReactElement {
  const contained = React.use(AlertDialogContainerContext) !== null
  const stickBottom = (mobilePlacement ?? (contained ? 'center' : 'bottom')) === 'bottom'
  const popupRef = React.useRef<HTMLDivElement>(null)
  const mergedRef = React.useMemo(() => mergeRefs(popupRef, ref), [ref])
  /* Where the main action leads, it is the first control in the popup. Focus still starts on
     Cancel, the choice that does no harm, and on touch on the popup, as Base UI does. */
  const actionFirst = useActionFirst()
  const focusCancel: AlertDialogPrimitive.Popup.Props['initialFocus'] = openType =>
    openType === 'touch'
      ? popupRef.current
      : popupRef.current?.querySelector<HTMLElement>(
          '[data-slot="alert-dialog-cancel"], [data-trigger-slot="alert-dialog-cancel"]'
        )
  return (
    <AlertDialogPortal {...portalProps}>
      <AlertDialogOverlay />
      <AlertDialogViewport data-stick-bottom={stickBottom ? '' : undefined}>
        {/* A page alert dialog is modal; Base UI hides the page with aria-hidden but
            does not set aria-modal, which the APG requires. A contained one leaves
            the page in reach, so it does not claim it. Its root is the dialog root,
            so the alertdialog role is set here. */}
        <AlertDialogPrimitive.Popup
          aria-modal={contained ? undefined : true}
          className={cn('a63-AlertDialog-popup', className)}
          data-contained={contained ? '' : undefined}
          data-size={size}
          data-slot="alert-dialog-popup"
          data-stick-bottom={stickBottom ? '' : undefined}
          role="alertdialog"
          data-variant={variant}
          initialFocus={initialFocus ?? (actionFirst ? focusCancel : undefined)}
          ref={mergedRef}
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

/**
 * The actions, written with Cancel first and the main action last. With `os="windows"` on
 * `UIProvider` the main action leads and Cancel closes the row.
 */
export function AlertDialogFooter({
  children,
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'div'> & {
  variant?: 'default' | 'bare'
}): React.ReactElement {
  const actions = useActionOrder(children)
  return (
    <div
      className={cn('a63-AlertDialog-footer', className)}
      data-a63-ground={variant === 'bare' ? undefined : 'muted'}
      data-action-order={actions.order}
      data-slot="alert-dialog-footer"
      data-variant={variant}
      {...props}
    >
      {actions.children}
    </div>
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

export { AlertDialogPrimitive }
