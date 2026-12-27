'use client'

import type { KeyboardKind } from '@atom63/ui-foundation'
import { useKeyboard, useShortcutResolver } from '../../hooks/use-shortcut'
import * as React from 'react'

import { type AppMenu, isCommandAvailable, listAppCommands } from './commands'

const NOT_TEXT = /^(button|checkbox|color|file|image|radio|range|reset|submit)$/

/** What a text field does with Ctrl or Command held: edit, move, undo. */
const TEXT_KEYS = /^([acvxyz]|arrow\w+|backspace|delete|home|end)$/i
/** The same letters by their place, for a layout that types no Latin ones. */
const TEXT_CODES = /^Key[ACVXYZ]$/
/** Formatting, which only rich text does. */
const RICH_TEXT_CODES = /^Key[BIU]$/

export function isTextField(element: Element): boolean {
  if (element instanceof HTMLInputElement) return !NOT_TEXT.test(element.type)
  return (
    element instanceof HTMLTextAreaElement ||
    (element instanceof HTMLElement && element.isContentEditable)
  )
}

function keepsKeyForText(field: Element, event: KeyboardEvent, keyboard: KeyboardKind): boolean {
  if (event.ctrlKey || event.metaKey) {
    if (!(field instanceof HTMLInputElement) && !(field instanceof HTMLTextAreaElement)) {
      if (RICH_TEXT_CODES.test(event.code)) return true
    }
    const typed = /^[\x20-\x7e]+$/.test(event.key)
    return typed ? TEXT_KEYS.test(event.key) : TEXT_CODES.test(event.code)
  }
  // Option types a character or moves by a word. Alt on a PC does neither, and Alt+Left left to the
  // browser would leave the page.
  return keyboard === 'apple' || !event.altKey
}

/** Whether the target is in the open list of a Select or Combobox, not in a list of the app's own. */
function isInOpenList(target: Element): boolean {
  const list = target.closest('[role="listbox"]')
  return (
    list !== null &&
    [...target.ownerDocument.querySelectorAll('[aria-expanded="true"][aria-controls]')].some(
      owner => owner.getAttribute('aria-controls') === list.id
    )
  )
}

/** Whether a modal dialog is open. A press on its backdrop leaves the focus on the page, so an event's target does not tell. */
export function isModalOpen(): boolean {
  return document.querySelector('[aria-modal="true"]:not([hidden])') !== null
}

/** Whether the target is in an open menu, or in or at the open list of a Select or Combobox. */
export function isInOpenPopup(target: Element): boolean {
  return (
    target.closest('[role="menu"]') !== null ||
    isInOpenList(target) ||
    target.matches('[role="combobox"][aria-expanded="true"]')
  )
}

/** Whether the key belongs to what is open or has focus, not to the app's commands. */
function isTaken(event: KeyboardEvent, keyboard: KeyboardKind): boolean {
  if (isModalOpen()) return true
  // Focus inside a shadow root is reported on its host.
  const [target] = event.composedPath()
  if (!(target instanceof Element)) return false
  if (target.closest('[role="menu"]') || isInOpenList(target)) return true
  if (isTextField(target)) return keepsKeyForText(target, event, keyboard)
  // Enter and Space press the control that has focus.
  return (
    !(event.ctrlKey || event.metaKey || event.altKey) &&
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
 * (`preventDefault`) is left alone, and one this hook takes is marked the same way, so a desktop's
 * own handlers must check `defaultPrevented`. Call it before attaching those.
 */
export function useAppShortcuts(
  menus: readonly AppMenu[],
  { enabled = true }: AppShortcutOptions = {}
): void {
  const keyboard = useKeyboard()
  const resolve = useShortcutResolver()
  const latest = React.useRef({ enabled, keyboard, menus, resolve })
  React.useLayoutEffect(() => {
    latest.current = { enabled, keyboard, menus, resolve }
  })

  React.useEffect(() => {
    const answer = (event: KeyboardEvent): void => {
      const { enabled, keyboard, menus, resolve } = latest.current
      if (!enabled || event.defaultPrevented || event.isComposing || isTaken(event, keyboard))
        return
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
