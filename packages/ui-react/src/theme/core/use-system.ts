import { useSyncExternalStore } from 'react'

import { resolveOs } from './resolve-system'
import type { OsChoice, OsSystem } from './types'

const subscribeToNothing = (): (() => void) => () => {}

/**
 * `resolveOs` for a render. The server cannot see the visitor's computer, so for `auto` it and
 * hydration read `undefined`; `serverOs` is the choice the server drew, where that is another one.
 */
export function useSystem(os: OsChoice, serverOs: OsChoice = os): OsSystem | undefined {
  return useSyncExternalStore(
    subscribeToNothing,
    () => resolveOs(os),
    () => (serverOs === 'auto' ? undefined : serverOs)
  )
}
