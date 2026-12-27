'use client'

import {
  resolveShortcut,
  type KeyboardKind,
  type ResolvedShortcut,
  type ShortcutKeys,
} from '@atom63/ui-foundation'
import * as React from 'react'

import { UIEnvironmentContext } from '../environment-context'

interface NavigatorWithHints extends Navigator {
  userAgentData?: { platform?: string }
}

const subscribeToNothing = (): (() => void) => () => {}

function readKeyboard(): KeyboardKind {
  const { platform, userAgentData } = navigator as NavigatorWithHints
  return /mac|iphone|ipad|ipod/i.test(userAgentData?.platform || platform) ? 'apple' : 'pc'
}

/** The keyboard in front of the person. The server render reads a PC's, then the client corrects it. */
export function useKeyboard(): KeyboardKind {
  return React.useSyncExternalStore(subscribeToNothing, readKeyboard, () => 'pc')
}

/**
 * `useShortcut` for a list whose length changes, such as every command of a menu: a function that
 * resolves one shortcut at a time for the chosen system and the person's keyboard.
 */
export function useShortcutResolver(): (keys: ShortcutKeys | undefined) => ResolvedShortcut | null {
  const { os } = React.useContext(UIEnvironmentContext)
  const keyboard = useKeyboard()
  return React.useCallback(
    keys => (keys === undefined ? null : resolveShortcut(keys, { keyboard, os })),
    [keyboard, os]
  )
}

/**
 * A shortcut as the chosen system (`UIProvider os`) writes and answers it: its `label` and `keys` to
 * draw, and `matches(event)` for the key handler, so what a menu shows is what the app answers. Null
 * when the system has no shortcut for the command. Check `reserved` before showing it on the web.
 */
export function useShortcut(keys: ShortcutKeys | undefined): ResolvedShortcut | null {
  const resolve = useShortcutResolver()
  return React.useMemo(() => resolve(keys), [keys, resolve])
}
