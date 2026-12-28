'use client'

import { Dialog as DialogPrimitive } from '@base-ui/react/dialog'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { DialogFooterVariant, DialogMobilePlacement, DialogSize } from '@atom63/ui-foundation'
import * as React from 'react'

import { useActionOrder } from '../../lib/action-order'
import { cn } from '../../lib/cn'
import { useUILabels } from '../../labels'
import { usePortalContainer } from '../portal-container'

/*
 * Dialog — a modal overlay (Base UI Dialog). The popup is the OVERLAY archetype
 * in its centered/modal form: it is a raised overlay surface
 * (--a63-surface-overlay + --a63-overlay-shadow + --a63-border-subtle), the
 * backdrop scrim + stacking read the --z-layer-scrim / --z-layer-modal
 * foundation, and entrance motion reads --a63-control-feedback-*. See dialog.css.
 *
 * The parts are named Content and Overlay, as in the other overlays; the CSS classes and data
 * slots keep Base UI's popup and backdrop.
 */

export const DialogCreateHandle: typeof DialogPrimitive.createHandle = DialogPrimitive.createHandle

/*
 * Base UI hides the rest of the page with aria-hidden while a modal dialog is
 * open, but does not set aria-modal, which the APG requires; and its Popup
 * does not expose the root's `modal` prop. The root passes it down here.
 * Base UI treats `true` and 'trap-focus' as modal (both hide the page), and
 * defaults to `true`, so a popup outside our root counts as modal too.
 * With `modal={false}` the page stays in use, so there is no scrim over it and
 * the viewport lets the pointer through, as in Drawer.
 */
const DialogModalContext = React.createContext<DialogPrimitive.Root.Props['modal']>(true)

export function Dialog<Payload>(props: DialogPrimitive.Root.Props<Payload>): React.ReactElement {
  return (
    <DialogModalContext.Provider value={props.modal ?? true}>
      <DialogPrimitive.Root {...props} />
    </DialogModalContext.Provider>
  )
}

export function DialogPortal(props: DialogPrimitive.Portal.Props): React.ReactElement {
  const { container, ...portalProps } = props
  const contextPortalContainer = usePortalContainer()
  return (
    <DialogPrimitive.Portal
      container={container ?? contextPortalContainer}
      data-slot="dialog-portal"
      {...portalProps}
    />
  )
}

export function DialogTrigger({
  className,
  ...props
}: DialogPrimitive.Trigger.Props): React.ReactElement {
  return (
    <DialogPrimitive.Trigger
      className={cn('a63-Dialog-trigger', className)}
      data-slot="dialog-trigger"
      {...props}
    />
  )
}

export function DialogClose(props: DialogPrimitive.Close.Props): React.ReactElement {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

export function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props): React.ReactElement {
  return (
    <DialogPrimitive.Backdrop
      className={cn('a63-Dialog-backdrop', className)}
      data-slot="dialog-backdrop"
      {...props}
    />
  )
}

export function DialogViewport({
  className,
  ...props
}: DialogPrimitive.Viewport.Props): React.ReactElement {
  return (
    <DialogPrimitive.Viewport
      className={cn('a63-Dialog-viewport', className)}
      data-slot="dialog-viewport"
      {...props}
    />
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

export function DialogContent({
  className,
  children,
  showCloseButton = true,
  mobilePlacement = 'bottom',
  size = 'md',
  closeProps,
  portalProps,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
  /** Where the popup sits on a phone: on the bottom edge (the default) or centred. */
  mobilePlacement?: DialogMobilePlacement
  /** The popup width. */
  size?: DialogSize
  /**
   * Props for the built-in close button. Its accessible name defaults to the
   * English "Close"; pass a localized one as `closeProps={{ 'aria-label': … }}`.
   */
  closeProps?: DialogPrimitive.Close.Props
  portalProps?: DialogPrimitive.Portal.Props
}): React.ReactElement {
  const labels = useUILabels()
  const modal = React.useContext(DialogModalContext)

  return (
    <DialogPortal {...portalProps}>
      {modal === false ? null : <DialogOverlay />}
      <DialogViewport
        data-mobile-placement={mobilePlacement}
        data-modal={modal === false ? 'false' : undefined}
      >
        <DialogPrimitive.Popup
          aria-modal={modal === false ? undefined : true}
          className={cn('a63-Dialog-popup', className)}
          data-mobile-placement={mobilePlacement}
          data-size={size}
          data-slot="dialog-popup"
          data-stick-bottom={mobilePlacement === 'bottom' ? '' : undefined}
          {...props}
        >
          {children}
          {showCloseButton && (
            <DialogPrimitive.Close
              aria-label={labels.close}
              className="a63-Dialog-close-button"
              data-slot="dialog-close-button"
              {...closeProps}
            >
              {closeProps?.children ?? <CloseIcon />}
            </DialogPrimitive.Close>
          )}
        </DialogPrimitive.Popup>
      </DialogViewport>
    </DialogPortal>
  )
}

export function DialogHeader({
  className,
  render,
  ...props
}: useRender.ComponentProps<'div'>): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Dialog-header', className),
    'data-slot': 'dialog-header',
  }
  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(defaultProps, props),
    render,
  })
}

/**
 * The actions, written with Cancel first and the main action last. With `os="windows"` on
 * `UIProvider` the main action leads and Cancel closes the row; text and layout elements keep their
 * place.
 */
export function DialogFooter({
  children,
  className,
  variant = 'default',
  render,
  ...props
}: useRender.ComponentProps<'div'> & {
  variant?: DialogFooterVariant
}): React.ReactElement {
  const actions = useActionOrder(children)
  const defaultProps = {
    className: cn('a63-Dialog-footer', className),
    'data-slot': 'dialog-footer',
    // The footer's own fill is a muted wash; `bare` has none.
    'data-a63-ground': variant === 'bare' ? undefined : 'muted',
    'data-action-order': actions.order,
    'data-variant': variant,
  }
  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(defaultProps, props, { children: actions.children }),
    render,
  })
}

export function DialogTitle({
  className,
  ...props
}: DialogPrimitive.Title.Props): React.ReactElement {
  return (
    <DialogPrimitive.Title
      className={cn('a63-Dialog-title', className)}
      data-slot="dialog-title"
      {...props}
    />
  )
}

export function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props): React.ReactElement {
  return (
    <DialogPrimitive.Description
      className={cn('a63-Dialog-description', className)}
      data-slot="dialog-description"
      {...props}
    />
  )
}

export function DialogPanel({
  className,
  scrollFade = true,
  render,
  ...props
}: useRender.ComponentProps<'div'> & {
  scrollFade?: boolean
}): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Dialog-panel', className),
    'data-scroll-fade': scrollFade ? '' : undefined,
    'data-slot': 'dialog-panel',
  }
  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(defaultProps, props),
    render,
  })
}

export { DialogPrimitive }
export type { DialogFooterVariant, DialogMobilePlacement, DialogSize }
