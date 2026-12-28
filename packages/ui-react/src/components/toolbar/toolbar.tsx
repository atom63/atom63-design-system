'use client'

import { type ToolbarOrientation, toolbarContract } from '@atom63/ui-foundation'
import { Toolbar as ToolbarPrimitive } from '@base-ui/react/toolbar'
import type { useRender } from '@base-ui/react/use-render'
import { createElement } from 'react'
import type * as React from 'react'

import { cn } from '../../lib/cn'
import { Button, type ButtonProps } from '../button'

/* Toolbar — the actions and controls that act on one view or one selection, in one
   row (Base UI Toolbar). It is one Tab stop; the arrow keys walk its controls. It
   draws no boundary of its own (one boundary per element): its buttons are muted
   ghost Buttons, which rest with no box and come to full contrast on hover, focus
   and press. Keep the view's main action outside it, at full contrast. */
export type ToolbarProps = Omit<ToolbarPrimitive.Root.Props, 'orientation'> & {
  /** The direction of the row, and of the arrow keys that walk it. @default 'horizontal' */
  orientation?: ToolbarOrientation
}

export function Toolbar({
  className,
  orientation = toolbarContract.defaultOrientation,
  ...props
}: ToolbarProps): React.ReactElement {
  return (
    <ToolbarPrimitive.Root
      className={cn('a63-Toolbar', className)}
      data-slot="toolbar"
      orientation={orientation}
      {...props}
    />
  )
}

export function ToolbarGroup({
  className,
  ...props
}: ToolbarPrimitive.Group.Props): React.ReactElement {
  return (
    <ToolbarPrimitive.Group
      className={cn('a63-Toolbar-group', className)}
      data-slot="toolbar-group"
      {...props}
    />
  )
}

export function ToolbarSeparator({
  className,
  ...props
}: ToolbarPrimitive.Separator.Props): React.ReactElement {
  return (
    <ToolbarPrimitive.Separator
      className={cn('a63-Separator a63-Toolbar-separator', className)}
      data-slot="toolbar-separator"
      {...props}
    />
  )
}

/** A toolbar action: a Button, ghost and muted unless you say otherwise (rule 6). */
export type ToolbarButtonProps = Omit<ButtonProps, 'render'> &
  Pick<ToolbarPrimitive.Button.Props, 'focusableWhenDisabled'> & {
    /** Makes the action a toggle, such as the view that is chosen, and says whether it is on. */
    pressed?: boolean
  }

export function ToolbarButton({
  className,
  disabled,
  focusableWhenDisabled,
  pressed,
  tone = 'muted',
  variant = 'ghost',
  ...props
}: ToolbarButtonProps): React.ReactElement {
  return (
    <ToolbarPrimitive.Button
      disabled={disabled}
      focusableWhenDisabled={focusableWhenDisabled}
      render={
        <Button
          aria-pressed={pressed}
          className={cn('a63-Toolbar-button', className)}
          data-pressed={pressed ? '' : undefined}
          tone={tone}
          variant={variant}
          {...props}
        />
      }
    />
  )
}

/** A toolbar action that navigates: a link with the look and axes of a ToolbarButton. */
export type ToolbarLinkProps = Omit<useRender.ComponentProps<'a'>, 'type'> &
  Pick<ButtonProps, 'edge' | 'indicator' | 'indicatorLabel' | 'shape' | 'size' | 'tone' | 'variant'>

/* A real link among the actions, on the same arrow-key walk. Pass `href`, or a
   router's link as `render`. A link has no disabled state, so a disabled toolbar
   leaves it working; leave the link out when there is nowhere to go. */
export function ToolbarLink({
  className,
  ref,
  render = createElement('a'),
  tone = 'muted',
  variant = 'ghost',
  ...props
}: ToolbarLinkProps): React.ReactElement {
  return (
    <ToolbarPrimitive.Link
      ref={ref}
      render={
        <Button
          className={cn('a63-Toolbar-button', className)}
          render={render as ButtonProps['render']}
          tone={tone}
          variant={variant}
          {...(props as ButtonProps)}
        />
      }
    />
  )
}

export { ToolbarPrimitive }
