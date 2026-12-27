'use client'

import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogContent,
  DialogTitle,
} from '../../components/dialog'
import { type ReactElement, useRef } from 'react'

import { useMainActionPlace } from '../../lib/action-order'
import { cn } from '../../lib/cn'
import { InformIconSlot } from './icon-slot'
import { InformMedia } from './media-slot'
import { resolveInformIcon } from './severity-icon'
import { InformActions } from './inform-actions'
import type { InformAction } from '../core/types'
import type { InformSurfaceProps } from './types'

export type InformDialogProps = InformSurfaceProps & {
  open: boolean
}

/** The main action at the end the chosen system gives it; the others keep the order they are written in. */
function ordered(
  actions: readonly InformAction[],
  mainActionPlace: 'first' | 'last' | undefined
): readonly InformAction[] {
  if (mainActionPlace === undefined) return actions
  const main = actions.filter(({ variant }) => variant === 'primary')
  const others = actions.filter(({ variant }) => variant !== 'primary')
  return mainActionPlace === 'first' ? [...main, ...others] : [...others, ...main]
}

/**
 * Blocking notice. Focus trapping, Escape, scroll locking, and background
 * inerting come from the Base UI dialog underneath — do not reimplement them.
 * `DialogContent` already renders its own portal, backdrop, and close button.
 */
export function InformDialog({
  actions,
  body,
  className,
  dismissable = true,
  icon,
  media,
  onDismiss,
  open,
  severity = 'info',
  title,
}: InformDialogProps): ReactElement {
  const mainActionPlace = useMainActionPlace()
  const popup = useRef<HTMLDivElement>(null)
  // Last in the row, the main action is still the one Return presses. A touch opens no keyboard focus.
  const hasMainActionLast =
    mainActionPlace === 'last' && actions?.some(({ variant }) => variant === 'primary')
  const focusMainAction = (interaction: string): HTMLElement | true =>
    (interaction !== 'touch' &&
      popup.current?.querySelector<HTMLElement>('.a63-InformActions > :last-child')) ||
    true
  const resolvedIcon = resolveInformIcon(icon, severity)

  return (
    <Dialog
      // A non-dismissable dialog shows no close button, and Escape and outside
      // presses must not close it either: it leaves only through its actions.
      disablePointerDismissal={!dismissable}
      onOpenChange={next => {
        if (!next && dismissable) onDismiss?.()
      }}
      open={open}
    >
      <DialogContent
        className={cn('a63-InformDialog', className)}
        data-severity={severity}
        initialFocus={hasMainActionLast ? focusMainAction : undefined}
        ref={popup}
        showCloseButton={dismissable}
      >
        <DialogHeader>
          {media === undefined ? null : <InformMedia>{media}</InformMedia>}
          {/*
            Same row structure as the other surfaces: the icon is a sibling of
            the text, not a child of the title. Nesting it inside the title
            indents only that line, leaving the body aligned with the icon
            rather than with the words above it.

            Inside DialogHeader, not around it: the header owns the dialog's
            padding, so a row wrapped around it would strand the icon outside
            the padded area.
          */}
          <div className="a63-InformDialog-row">
            {resolvedIcon === null ? null : <InformIconSlot>{resolvedIcon}</InformIconSlot>}
            {/*
              Vertical rhythm stays the dialog's own. It is a larger surface
              than the banner or the flyout and the design system already sets
              its title-to-description gap; overriding it here would make an
              inform dialog sit differently from every other dialog in the app.
            */}
            <div className="a63-InformDialog-text">
              {title === undefined ? null : <DialogTitle>{title}</DialogTitle>}
              <DialogDescription>{body}</DialogDescription>
            </div>
          </div>
        </DialogHeader>
        {actions === undefined ? null : (
          <DialogFooter>
            <InformActions actions={ordered(actions, mainActionPlace)} />
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
