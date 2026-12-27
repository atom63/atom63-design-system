'use client'

import * as React from 'react'

import { afterAnimations } from './after-animations'

/**
 * Keeps what leaves on the page until its exit animation ends. While `value` is null the last one
 * is still returned, with `leaving` true; style the exit on that and put `ref` on the element.
 * Null once it has left. With no animation (reduced motion) it leaves at once.
 */
export function useExit<T, E extends Element>(
  value: T | null
): { leaving: boolean; ref: React.RefObject<E | null>; shown: T | null } {
  const ref = React.useRef<E>(null)
  const [shown, setShown] = React.useState(value)
  if (value !== null && value !== shown) setShown(value)
  const leaving = value === null && shown !== null
  React.useLayoutEffect(
    () => (leaving ? afterAnimations(ref.current, () => setShown(null)) : undefined),
    [leaving]
  )
  return { leaving, ref, shown: value ?? shown }
}
