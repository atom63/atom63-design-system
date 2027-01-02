import { flushSync } from 'react-dom'

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** What a turn changes: a new look spreads from the knob; new habits move the parts to their new places. */
export type TurnKind = 'habits' | 'look'

let running: ViewTransition | undefined
let pressed = { x: 0, y: 0 }

/** Starts a page-wide change of look or habits. landing.css holds the movement. */
export function turn(kind: TurnKind, change: () => void): void {
  const root = document.documentElement
  if (typeof document.startViewTransition !== 'function' || prefersReducedMotion()) {
    change()
    return
  }
  const knob = document.querySelector('.landing-dial')?.getBoundingClientRect()
  const from =
    knob && knob.bottom > 0 && knob.top < window.innerHeight
      ? { x: knob.x + knob.width / 2, y: knob.y + knob.height / 2 }
      : pressed
  root.style.setProperty('--turn-x', `${from.x}px`)
  root.style.setProperty('--turn-y', `${from.y}px`)
  root.dataset.turn = kind
  // Below the first screen the small desktop may sit half under the window's bars.
  const body = document.querySelector('.landing-body')
  root.toggleAttribute('data-turn-stage', body !== null && body.scrollTop < 8)
  const transition = document.startViewTransition(() => flushSync(change))
  running = transition
  // A skipped transition rejects `ready`; the change itself has still happened.
  transition.ready.catch(() => {})
  transition.finished
    .catch(() => {})
    .finally(() => {
      if (running === transition) {
        running = undefined
        delete root.dataset.turn
        root.removeAttribute('data-turn-stage')
      }
    })
}

/** A press ends a running change, so the page under the pointer is the real one, and marks where the next starts. */
export function trackPresses(): () => void {
  const onPress = (event: PointerEvent) => {
    pressed = { x: event.clientX, y: event.clientY }
    running?.skipTransition()
  }
  window.addEventListener('pointerdown', onPress, true)
  return () => window.removeEventListener('pointerdown', onPress, true)
}
