'use client'

import * as React from 'react'

/** Less than this is a browser bar that came or went, not a keyboard. */
const MIN_KEYBOARD = 100

/**
 * Keeps a full-height element clear of a phone's on-screen keyboard, which covers the page without
 * resizing it. While the keyboard is up the element has `data-keyboard` and two properties:
 * `--a63-keyboard-size`, the height the keyboard covers, and `--a63-keyboard-offset`, how far the
 * browser has pushed the page up to show the field. `AppView layout="phone"` does this itself; use
 * the hook for a chat surface of your own, and take the size off its height:
 * `block-size: calc(100dvh - var(--a63-keyboard-size, 0px))`,
 * `translate: 0 var(--a63-keyboard-offset, 0px)`. A page zoomed by pinching is left alone.
 */
export function useKeyboardInset(
  ref: React.RefObject<HTMLElement | null>,
  { enabled = true }: { enabled?: boolean } = {}
): void {
  React.useLayoutEffect(() => {
    const element = ref.current
    const viewport = typeof window === 'undefined' ? null : window.visualViewport
    if (!enabled || !element || !viewport) return

    const clear = () => {
      element.removeAttribute('data-keyboard')
      element.style.removeProperty('--a63-keyboard-size')
      element.style.removeProperty('--a63-keyboard-offset')
    }
    const update = () => {
      const covered = Math.round(window.innerHeight - viewport.height)
      if (viewport.scale > 1.01 || covered < MIN_KEYBOARD) {
        clear()
        return
      }
      element.setAttribute('data-keyboard', '')
      element.style.setProperty('--a63-keyboard-size', `${covered}px`)
      element.style.setProperty(
        '--a63-keyboard-offset',
        `${Math.max(0, Math.round(viewport.offsetTop))}px`
      )
    }
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
      clear()
    }
  }, [enabled, ref])
}
