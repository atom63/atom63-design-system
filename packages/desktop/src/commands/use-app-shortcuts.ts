'use client'

import { useShortcutResolver } from '@atom63/ui-react'
import * as React from 'react'

import { type AppMenu, isCommandAvailable, listAppCommands } from './commands'

const NOT_TEXT = /^(button|checkbox|color|file|image|radio|range|reset|submit)$/

/** What a text field does with Ctrl or Command held: edit, move, undo. */
const TEXT_KEYS = /^([acvxyz]|arrow\w+|backspace|delete|home|end|enter)$/i
/** The same letters by their place, for a layout that types no Latin ones. */
const TEXT_CODES = /^Key[ACVXYZ]$/

function isTextField(element: Element): boolean {
  if (element instanceof HTMLInputElement) return !NOT_TEXT.test(element.type)
  return (
    element instanceof HTMLTextAreaElement ||
    (element instanceof HTMLElement && element.isContentEditable)
  )
}

/** Whether the key belongs to what has focus, not to the app's commands. */
function belongsToFocus(event: KeyboardEvent): boolean {
  // Focus inside a shadow root is reported on its host.
  const [target] = event.composedPath()
  if (!(target instanceof Element)) return false
  if (target.closest('[aria-modal="true"], [role="menu"]')) return true
  const withCommand = event.ctrlKey || event.metaKey
  if (isTextField(target)) {
    const typed = /^[\x20-\x7e]+$/.test(event.key)
    return !withCommand || (typed ? TEXT_KEYS.test(event.key) : TEXT_CODES.test(event.code))
  }
  // Enter and Space press the control that has focus.
  return (
    !withCommand &&
    !event.altKey &&
    (event.key === 'Enter' || event.key === ' ') &&
    target.closest('a[href], button, select, summary, input, [role="button"]') !== null
  )
}

export interface AppShortcutOptions {
  /** Whether this app takes the keyboard: true for the window in front only. @default true */
  enabled?: boolean
}

/**
 * Answers the shortcuts the app's menus show, as the chosen system writes them. A key stays with a
 * text field that would use it, an open menu and a modal dialog. A key another handler already took
 * (`preventDefault`) is left alone, and one this hook takes is marked the same way.
 */
export function useAppShortcuts(
  menus: readonly AppMenu[],
  { enabled = true }: AppShortcutOptions = {}
): void {
  const resolve = useShortcutResolver()
  const latest = React.useRef({ enabled, menus, resolve })
  React.useLayoutEffect(() => {
    latest.current = { enabled, menus, resolve }
  })

  React.useEffect(() => {
    const answer = (event: KeyboardEvent): void => {
      const { enabled, menus, resolve } = latest.current
      if (!enabled || event.defaultPrevented || event.isComposing || belongsToFocus(event)) return
      const command = listAppCommands(menus).find(
        ({ keys, run }) => run && resolve(keys)?.matches(event)
      )
      if (!command) return
      // An unavailable command still takes its key: Back with no history must not leave the page.
      event.preventDefault()
      // A key held down does not flip a choice back and forth.
      if (event.repeat && command.checked !== undefined) return
      if (isCommandAvailable(command)) command.run?.()
    }
    window.addEventListener('keydown', answer)
    return () => window.removeEventListener('keydown', answer)
  }, [])
}
