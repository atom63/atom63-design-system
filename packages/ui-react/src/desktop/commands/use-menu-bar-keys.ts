'use client'

import { useDirection } from '@base-ui/react/direction-provider'
import { platformConventions } from '@atom63/ui-foundation'
import * as React from 'react'

import { useKeyboard, useShortcutResolver } from '../../hooks/use-shortcut'
import { useUIEnvironment } from '../../provider'
import { assignAccessKeys, pressedAccessKey } from './access-keys'
import { type AppMenu, listAppCommands } from './commands'
import { isInOpenPopup, isModalOpen, isTextField } from './use-app-shortcuts'

interface MenuBarKeys {
  accessKeys: ReadonlyMap<string, string>
  barProps: {
    onBlur: (event: React.FocusEvent) => void
    onKeyDown: (event: React.KeyboardEvent) => void
    ref: React.RefObject<HTMLDivElement | null>
  }
  /** Runs a chosen command, after the focus is back where the keyboard came from. */
  choose: (run: () => void) => void
  enabled: boolean
  /** Set while the focus goes back to where it came from; otherwise a menu returns it to its title. */
  finalFocus: (() => undefined) | undefined
  menuProps: (id: string) => {
    onOpenChange: (open: boolean, details: { reason: string }) => void
    open: boolean
  }
  /** Runs the row whose letter is pressed in an open menu. */
  onMenuKeyDownCapture: (event: React.KeyboardEvent) => void
  shown: boolean
}

const NO_KEYS: ReadonlyMap<string, string> = new Map()

const leaveFocus = (): undefined => undefined

function focusAgain(origin: HTMLElement): void {
  if (origin.isConnected && origin !== document.body) origin.focus()
  else if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}

/**
 * The keys that reach a menu bar from anywhere in the app, as the chosen system has them: Alt alone,
 * Alt and a menu's letter, or the shortcut that moves the focus to the bar. Leaving the bar gives
 * the focus back to where it was.
 */
export function useMenuBarKeys(menus: readonly AppMenu[], active: boolean): MenuBarKeys {
  const { os } = useUIEnvironment()
  const { accessKeys: enabled, focusKey } = platformConventions[os ?? 'macos'].menuBar
  const direction = useDirection()
  const keyboard = useKeyboard()
  const resolve = useShortcutResolver()
  const accessKeys = React.useMemo(
    () => (enabled ? assignAccessKeys(menus) : NO_KEYS),
    [enabled, menus]
  )
  const bar = React.useRef<HTMLDivElement>(null)
  const [lastOpened, setOpenMenu] = React.useState<string | null>(null)
  // An app can take a menu away while it is open.
  const openMenu = menus.some(({ id }) => id === lastOpened) ? lastOpened : null
  const [shown, setShown] = React.useState(false)
  /** What had the focus before the keyboard came to the bar; the page itself when nothing had. */
  const origin = React.useRef<HTMLElement | null>(null)
  const chosen = React.useRef<(() => void) | null>(null)
  /** Set as a menu closes for good, to give the focus back to the origin. */
  const [returning, setReturning] = React.useState(false)

  const choose = React.useCallback((run: () => void): void => {
    if (origin.current === null) run()
    else chosen.current = run
  }, [])

  React.useEffect(() => {
    if (!returning || openMenu !== null) return
    const back = origin.current
    const run = chosen.current
    origin.current = null
    chosen.current = null
    setShown(false)
    if (back) focusAgain(back)
    run?.()
  }, [openMenu, returning])

  const titles = (): HTMLElement[] => [
    ...(bar.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []),
  ]

  const enter = (): void => {
    const focused = document.activeElement
    if (focused instanceof HTMLElement && !bar.current?.contains(focused)) origin.current = focused
    setReturning(false)
  }

  const focusBar = (): void => {
    enter()
    if (enabled) setShown(true)
    titles()[0]?.focus()
  }

  const leave = (): void => {
    setShown(false)
    if (openMenu !== null) {
      setReturning(origin.current !== null)
      setOpenMenu(null)
      return
    }
    const back = origin.current
    origin.current = null
    // Reached with Tab, the bar has nowhere to go back to.
    if (back) focusAgain(back)
  }

  /** Opens the menu with this letter on its first row, as the down arrow does on its title. */
  const openByLetter = (letter: string | undefined): boolean => {
    const index = menus.findIndex(({ id }) => accessKeys.get(id) === letter)
    const title = letter === undefined ? undefined : titles()[index]
    if (!title) return false
    enter()
    setShown(true)
    title.focus()
    title.dispatchEvent(
      new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key: 'ArrowDown' })
    )
    return true
  }

  const current = {
    active,
    enabled,
    focusBar,
    focusKey,
    keyboard,
    leave,
    menus,
    openByLetter,
    openMenu,
    resolve,
  }
  const latest = React.useRef(current)
  React.useLayoutEffect(() => {
    latest.current = current
  })

  React.useEffect(() => {
    // Alt goes to the bar only when it is pressed and released on its own.
    let altAlone = false
    let pointerDown = false
    const isInBar = (): boolean =>
      latest.current.openMenu !== null || !!bar.current?.contains(document.activeElement)
    const cancel = (): void => {
      altAlone = false
      if (!isInBar()) setShown(false)
    }

    const press = (event: KeyboardEvent): void => {
      const { active, enabled, focusBar, focusKey, keyboard, leave, menus, openByLetter, resolve } =
        latest.current
      if (event.key !== 'Alt') altAlone = false
      if (!active || event.defaultPrevented || event.isComposing || isModalOpen()) return
      const [target] = event.composedPath()
      // Another menu or list keeps the keys while it is open.
      if (!isInBar() && target instanceof Element && isInOpenPopup(target)) return
      // A shortcut of the app comes before the bar's keys.
      if (listAppCommands(menus).some(({ keys, run }) => run && resolve(keys)?.matches(event)))
        return

      if (resolve(focusKey)?.matches(event)) {
        event.preventDefault()
        if (event.repeat) return
        if (isInBar()) leave()
        else focusBar()
        return
      }
      if (!enabled || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key === 'Alt') {
        // Alt during a drag changes the drag.
        if (event.repeat || pointerDown) return
        altAlone = true
        setShown(true)
        // A PC's browser would go to its own menu.
        if (keyboard === 'pc') event.preventDefault()
        return
      }
      if (!event.altKey || event.getModifierState('AltGraph') || isInBar()) return
      // Option types a character on Apple's keyboards.
      if (keyboard === 'apple' && target instanceof Element && isTextField(target)) return
      if (openByLetter(pressedAccessKey(event))) event.preventDefault()
    }

    const release = (event: KeyboardEvent): void => {
      if (event.key !== 'Alt') return
      const { focusBar, keyboard, leave } = latest.current
      if (!altAlone) return cancel()
      altAlone = false
      if (keyboard === 'pc') event.preventDefault()
      if (isInBar()) leave()
      else focusBar()
    }

    const pointer = (event: PointerEvent): void => {
      pointerDown = event.type === 'pointerdown'
      if (!pointerDown) return
      cancel()
      // A press elsewhere is where the person is now, not where the keyboard came from.
      const { target } = event
      const inMenus =
        target instanceof Element &&
        (bar.current?.contains(target) || target.closest('[role="menu"]') !== null)
      if (!inMenus) origin.current = null
    }
    const blur = (): void => {
      pointerDown = false
      cancel()
    }

    window.addEventListener('keydown', press)
    window.addEventListener('keyup', release)
    window.addEventListener('pointerdown', pointer, true)
    window.addEventListener('pointerup', pointer, true)
    window.addEventListener('pointercancel', pointer, true)
    window.addEventListener('wheel', cancel, { capture: true, passive: true })
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', press)
      window.removeEventListener('keyup', release)
      window.removeEventListener('pointerdown', pointer, true)
      window.removeEventListener('pointerup', pointer, true)
      window.removeEventListener('pointercancel', pointer, true)
      window.removeEventListener('wheel', cancel, true)
      window.removeEventListener('blur', blur)
    }
  }, [])

  return {
    accessKeys,
    barProps: {
      ref: bar,
      onBlur: ({ relatedTarget }) => {
        // The menus are in the bar for React, wherever they are drawn.
        if (openMenu !== null || bar.current?.contains(relatedTarget)) return
        setShown(false)
        // Tab went on to something else. Nothing has the focus when the browser's window lost it.
        if (relatedTarget && !relatedTarget.closest('[role="menu"]') && !returning)
          origin.current = null
      },
      onKeyDown: event => {
        if (!bar.current?.contains(event.target as Node)) return
        if (event.ctrlKey || event.metaKey || event.repeat) return
        if (event.key === 'Escape' && openMenu === null && origin.current !== null) {
          event.preventDefault()
          leave()
        } else if (enabled && openByLetter(pressedAccessKey(event))) {
          event.preventDefault()
        }
      },
    },
    choose,
    enabled,
    finalFocus: returning ? leaveFocus : undefined,
    menuProps: id => ({
      open: openMenu === id,
      onOpenChange: (open, { reason }) => {
        // The focus still on its way to a menu that has just opened is not a reason to close it.
        if (!open && reason === 'trigger-focus') return
        // Opened with the pointer, the menu goes back to its title.
        setReturning(!open && reason === 'item-press' && origin.current !== null)
        setOpenMenu(current => (open ? id : current === id ? null : current))
      },
    }),
    onMenuKeyDownCapture: event => {
      if (!enabled || event.ctrlKey || event.metaKey) return
      const letter = pressedAccessKey(event)
      const menu = event.target instanceof Element && event.target.closest('[role="menu"]')
      if (letter === undefined || !menu) return
      const row = menu.querySelector<HTMLElement>(`[data-access-key="${letter}"]`)
      if (!row) return
      event.preventDefault()
      event.stopPropagation()
      // The press that opened the menu can still be held down.
      if (event.repeat) return
      row.focus()
      if (row.getAttribute('aria-haspopup') !== 'menu') return row.click()
      row.dispatchEvent(
        new KeyboardEvent('keydown', {
          bubbles: true,
          cancelable: true,
          key: direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight',
        })
      )
    },
    shown,
  }
}
