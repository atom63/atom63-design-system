'use client'

import type { ShortcutKeys } from '@atom63/ui-foundation'
import type * as React from 'react'

import { useShortcut } from '../hooks/use-shortcut'

export interface ShortcutTextProps {
  /**
   * The shortcut, written for the chosen system and the person's keyboard: `Mod+C` draws ⌘C or
   * Ctrl+C. Pass `platformCommands.rename` for a command whose keys differ by system. Nothing is
   * drawn when the system has none or the browser keeps it for itself. Replaces the children.
   */
  keys?: ShortcutKeys
}

/** What a menu's shortcut part draws, or null when there is nothing to draw. */
export function useShortcutText(
  keys: ShortcutKeys | undefined,
  children: React.ReactNode
): React.ReactNode {
  const shortcut = useShortcut(keys)
  if (keys === undefined) return children
  if (!shortcut || shortcut.reserved) return null
  // Glyphs are read as their Unicode names or not at all, so they are read in words.
  return shortcut.label === shortcut.name ? (
    shortcut.label
  ) : (
    <>
      <span aria-hidden="true">{shortcut.label}</span>
      <span className="sr-only">{shortcut.name}</span>
    </>
  )
}
