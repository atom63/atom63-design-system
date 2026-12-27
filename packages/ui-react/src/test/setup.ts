import '@testing-library/jest-dom'
import type { TestingLibraryMatchers } from '@testing-library/jest-dom/matchers'
import { afterEach, expect } from 'vitest'
import type { AxeMatchers } from 'vitest-axe'
import * as axeMatchers from 'vitest-axe/matchers'

expect.extend(axeMatchers)

// jsdom lacks these observers, which scroll/lazy components use in effects.
class NoopObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
  takeRecords(): [] {
    return []
  }
}
globalThis.ResizeObserver ??= NoopObserver as unknown as typeof ResizeObserver
globalThis.IntersectionObserver ??= NoopObserver as unknown as typeof IntersectionObserver

// jsdom lacks matchMedia; responsive hooks (useIsMobile, embla) read it on mount.
if (typeof window !== 'undefined' && typeof window.matchMedia !== 'function') {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

// jsdom lacks pointer capture; Sonner captures the pointer when a toast is pressed (to swipe it).
if (typeof Element !== 'undefined' && typeof Element.prototype.setPointerCapture !== 'function') {
  Element.prototype.setPointerCapture = () => {}
  Element.prototype.releasePointerCapture = () => {}
  Element.prototype.hasPointerCapture = () => false
}

// Node's experimental `localStorage` global can shadow jsdom's and lacks `clear()`.
function clearStorage(storage: Storage | undefined): void {
  if (typeof storage?.clear === 'function') storage.clear()
}

afterEach(() => {
  clearStorage(globalThis.localStorage)
  clearStorage(globalThis.sessionStorage)
})

declare module 'vitest' {
  // Vitest 5 gives Assertion two type parameters, so the augmentations that
  // jest-dom and vitest-axe ship no longer merge; extend Matchers instead. T must match
  // Vitest's declaration for the interfaces to merge.
  /* eslint-disable @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars */
  interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown>
    extends AxeMatchers, TestingLibraryMatchers<unknown, R> {}
  interface AsymmetricMatchersContaining extends AxeMatchers {}
  /* eslint-enable @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars */
}
