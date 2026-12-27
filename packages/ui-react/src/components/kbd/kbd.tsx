'use client'

import { type KbdSize, type ShortcutKeys, kbdContract } from '@atom63/ui-foundation'
import type * as React from 'react'

import { useShortcut } from '../../hooks/use-shortcut'
import { cn } from '../../lib/cn'

export type KbdProps = React.ComponentProps<'kbd'> & {
  size?: KbdSize
}

/* Presentational keyboard-key cap. `KbdGroup` lays out a sequence (e.g. ⌘ + K). */
export function Kbd({
  className,
  size = kbdContract.defaultSize,
  ...props
}: KbdProps): React.ReactElement {
  return <kbd className={cn('a63-Kbd', className)} data-size={size} data-slot="kbd" {...props} />
}

export type KbdGroupProps = React.ComponentProps<'div'> & {
  /**
   * The shortcut, one cap a key, written for the chosen system and the person's keyboard: `Mod+K`
   * draws ⌘ K or Ctrl K. Nothing is drawn when the system has none or the browser keeps it for
   * itself. Replaces the children.
   */
  keys?: ShortcutKeys
  /** The size of the caps drawn from `keys`. */
  size?: KbdSize
}

export function KbdGroup({
  children,
  className,
  keys,
  size,
  ...props
}: KbdGroupProps): React.ReactElement | null {
  const shortcut = useShortcut(keys)
  if (keys !== undefined && (!shortcut || shortcut.reserved)) return null
  return (
    <div className={cn('a63-KbdGroup', className)} data-slot="kbd-group" {...props}>
      {shortcut
        ? shortcut.keys.map(({ label, name }) => (
            <Kbd key={name} size={size}>
              {label === name ? (
                label
              ) : (
                <>
                  <span aria-hidden="true">{label}</span>
                  <span className="sr-only">{name}</span>
                </>
              )}
            </Kbd>
          ))
        : children}
    </div>
  )
}
