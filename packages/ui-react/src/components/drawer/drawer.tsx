'use client'

import { Drawer as DrawerPrimitive } from '@base-ui/react/drawer'
import type { DrawerDirection, DrawerFooterVariant } from '@atom63/ui-foundation'
import * as React from 'react'
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from 'react'

import { cn } from '../../lib/cn'
import { usePortalContainer } from '../portal-container'

/*
 * Drawer — a Base UI-backed bottom/side drawer (swipe-to-dismiss, scrim, a11y).
 * The public Atom63 compound API stays stable while the implementation is now
 * rooted in the same Base UI primitive family as Dialog/Popover/Sheet.
 */

export type DrawerAsChildProps = {
  /** Merges trigger props onto the single child element (Radix-compatible).
   *  @deprecated Pass the element as `render` instead. */
  asChild?: boolean
  render?: ReactElement
  children?: ReactNode
}

export type DrawerRootProps = Omit<DrawerPrimitive.Root.Props, 'swipeDirection'> & {
  /** Visual edge the drawer is anchored to. */
  direction?: DrawerDirection
  /** Override the inferred dismiss direction when needed. */
  swipeDirection?: DrawerPrimitive.Root.Props['swipeDirection']
}

type DrawerContextValue = {
  direction: DrawerDirection
  /** False for a persistent sheet: no backdrop, and the page behind stays usable. */
  modal: boolean
}

export type DrawerContentProps = Omit<DrawerPrimitive.Popup.Props, 'children'> & {
  children?: React.ReactNode
  contentProps?: DrawerPrimitive.Content.Props
  /**
   * How far a top or bottom drawer stops short of the opposite screen edge, as
   * a CSS length such as `'3rem'` or `'max(3rem, var(--a63-safe-area-top, 0px))'`.
   * Left and right drawers ignore it. Without it, the drawer reads the public
   * `--a63-drawer-gutter` token from its scope (6rem at `:root`).
   */
  gutter?: string
  portalProps?: DrawerPrimitive.Portal.Props
  viewportProps?: DrawerPrimitive.Viewport.Props
}

type DrawerViewportStyle = DrawerPrimitive.Viewport.Props['style']

/** Set the public `--a63-drawer-gutter` slot on the viewport, keeping any style the caller passed. */
function withDrawerGutter(
  style: DrawerViewportStyle,
  gutter: string | undefined
): DrawerViewportStyle {
  if (gutter === undefined) return style
  const gutterStyle = { '--a63-drawer-gutter': gutter } as React.CSSProperties
  if (typeof style === 'function') return state => ({ ...style(state), ...gutterStyle })
  return { ...style, ...gutterStyle }
}

const DrawerContext = React.createContext<DrawerContextValue>({
  direction: 'bottom',
  modal: true,
})

/** Compose a `render` element with children. */
function composeDrawerSlot(render: ReactElement | undefined, children: ReactNode) {
  if (render && children && isValidElement<{ children?: ReactNode }>(render)) {
    return cloneElement(render, undefined, children)
  }
  return render ?? children
}

function resolveTriggerRender(
  asChild: boolean | undefined,
  render: ReactElement | undefined,
  children: ReactNode
): { render?: ReactElement; children?: ReactNode } {
  if (render) {
    const composedRender = composeDrawerSlot(render, children)
    return {
      render: isValidElement(composedRender) ? composedRender : render,
      children: undefined,
    }
  }
  if (asChild && isValidElement(children)) {
    return { render: children as ReactElement, children: undefined }
  }
  return { render: undefined, children }
}

function swipeDirectionForDirection(
  direction: DrawerDirection
): DrawerPrimitive.Root.Props['swipeDirection'] {
  switch (direction) {
    case 'top':
      return 'up'
    case 'bottom':
      return 'down'
    case 'left':
      return 'left'
    case 'right':
      return 'right'
  }
}

export function Drawer({
  direction = 'bottom',
  swipeDirection,
  children,
  ...props
}: DrawerRootProps): React.ReactElement {
  return (
    <DrawerContext.Provider value={{ direction, modal: props.modal !== false }}>
      <DrawerPrimitive.Root
        data-slot="drawer"
        swipeDirection={swipeDirection ?? swipeDirectionForDirection(direction)}
        {...props}
      >
        {children}
      </DrawerPrimitive.Root>
    </DrawerContext.Provider>
  )
}

export type DrawerTriggerProps = DrawerPrimitive.Trigger.Props & DrawerAsChildProps

export function DrawerTrigger({
  asChild,
  render,
  children,
  ...props
}: DrawerTriggerProps): React.ReactElement {
  const slot = resolveTriggerRender(asChild, render, children)
  return (
    <DrawerPrimitive.Trigger data-slot="drawer-trigger" render={slot.render} {...props}>
      {slot.children}
    </DrawerPrimitive.Trigger>
  )
}

export function DrawerPortal(props: DrawerPrimitive.Portal.Props): React.ReactElement | null {
  const { container, ...portalProps } = props
  const contextPortalContainer = usePortalContainer()
  return (
    <DrawerPrimitive.Portal
      container={container ?? contextPortalContainer}
      data-slot="drawer-portal"
      {...portalProps}
    />
  )
}

export type DrawerCloseProps = DrawerPrimitive.Close.Props & DrawerAsChildProps

export function DrawerClose({
  asChild,
  render,
  children,
  ...props
}: DrawerCloseProps): React.ReactElement {
  const slot = resolveTriggerRender(asChild, render, children)
  return (
    <DrawerPrimitive.Close data-slot="drawer-close" render={slot.render} {...props}>
      {slot.children}
    </DrawerPrimitive.Close>
  )
}

export function DrawerOverlay({
  className,
  ...props
}: DrawerPrimitive.Backdrop.Props): React.ReactElement {
  return (
    <DrawerPrimitive.Backdrop
      className={cn('a63-Drawer-overlay', className)}
      data-slot="drawer-overlay"
      {...props}
    />
  )
}

export function DrawerContent({
  className,
  children,
  contentProps,
  gutter,
  portalProps,
  viewportProps,
  ...props
}: DrawerContentProps): React.ReactElement {
  const { direction, modal } = React.useContext(DrawerContext)
  const viewportStyle = withDrawerGutter(viewportProps?.style, gutter)

  return (
    <DrawerPortal {...portalProps}>
      {modal ? <DrawerOverlay /> : null}
      <DrawerPrimitive.Viewport
        {...viewportProps}
        className={cn('a63-Drawer-viewport', viewportProps?.className)}
        style={viewportStyle}
        data-modal={modal ? undefined : 'false'}
        data-side={direction}
        data-slot="drawer-viewport"
      >
        <DrawerPrimitive.Popup
          // Base UI hides the page behind a modal drawer but does not set
          // aria-modal, which the APG requires (see Dialog).
          aria-modal={modal ? true : undefined}
          className={cn('a63-Drawer-content', className)}
          data-side={direction}
          data-slot="drawer-content"
          {...props}
        >
          <DrawerPrimitive.Content
            {...contentProps}
            className={cn('a63-Drawer-contentInner', contentProps?.className)}
            data-slot="drawer-content-inner"
          >
            {/* Grab handle — only shown for the bottom direction (see drawer.css). */}
            <DrawerHandle />
            {children}
          </DrawerPrimitive.Content>
        </DrawerPrimitive.Popup>
      </DrawerPrimitive.Viewport>
    </DrawerPortal>
  )
}

export function DrawerHandle({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return <div className={cn('a63-Drawer-handle', className)} data-slot="drawer-handle" {...props} />
}

export function DrawerHeader({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return <div className={cn('a63-Drawer-header', className)} data-slot="drawer-header" {...props} />
}

export function DrawerFooter({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<'div'> & { variant?: DrawerFooterVariant }): React.ReactElement {
  return (
    <div
      className={cn('a63-Drawer-footer', className)}
      data-a63-ground={variant === 'bare' ? undefined : 'muted'}
      data-slot="drawer-footer"
      data-variant={variant}
      {...props}
    />
  )
}

export function DrawerBody({
  className,
  ...props
}: React.ComponentProps<'div'>): React.ReactElement {
  return <div className={cn('a63-Drawer-body', className)} data-slot="drawer-body" {...props} />
}

export function DrawerTitle({
  className,
  ...props
}: DrawerPrimitive.Title.Props): React.ReactElement {
  return (
    <DrawerPrimitive.Title
      className={cn('a63-Drawer-title', className)}
      data-slot="drawer-title"
      {...props}
    />
  )
}

export function DrawerDescription({
  className,
  ...props
}: DrawerPrimitive.Description.Props): React.ReactElement {
  return (
    <DrawerPrimitive.Description
      className={cn('a63-Drawer-description', className)}
      data-slot="drawer-description"
      {...props}
    />
  )
}
