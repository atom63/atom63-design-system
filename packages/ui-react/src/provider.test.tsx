import { act, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { UIProvider } from './provider'

function mockColorScheme(dark: boolean) {
  const listeners = new Set<() => void>()
  const query = {
    matches: dark,
    media: '(prefers-color-scheme: dark)',
    addEventListener: (_type: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: string, listener: () => void) => listeners.delete(listener),
  }
  vi.spyOn(window, 'matchMedia').mockImplementation(() => query as unknown as MediaQueryList)
  return {
    listeners,
    set(next: boolean) {
      query.matches = next
      for (const listener of listeners) listener()
    },
  }
}

describe('UIProvider mode', () => {
  afterEach(() => vi.restoreAllMocks())

  it('stamps the OS preference for mode="system" and follows changes', () => {
    const scheme = mockColorScheme(true)
    const { container } = render(<UIProvider mode="system">content</UIProvider>)
    const scope = container.firstElementChild
    expect(scope).toHaveAttribute('data-a63-mode', 'dark')

    act(() => scheme.set(false))
    expect(scope).toHaveAttribute('data-a63-mode', 'light')
  })

  it('does not listen to the OS preference for an explicit mode', () => {
    const scheme = mockColorScheme(true)
    const { container } = render(<UIProvider mode="light">content</UIProvider>)
    expect(container.firstElementChild).toHaveAttribute('data-a63-mode', 'light')
    expect(scheme.listeners.size).toBe(0)
  })
})
