import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import '../../styles/index.css'
import { AppView } from './app-view'

/** A visual viewport the test can shrink, as a phone does when its keyboard comes up. */
class FakeViewport extends EventTarget {
  height = window.innerHeight
  offsetTop = 0
  scale = 1
  set(next: { height?: number; offsetTop?: number; scale?: number }) {
    Object.assign(this, next)
    act(() => {
      this.dispatchEvent(new Event('resize'))
    })
  }
}

const own = Object.getOwnPropertyDescriptor(window, 'visualViewport')

function fakeViewport(): FakeViewport {
  const viewport = new FakeViewport()
  Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport })
  return viewport
}

afterEach(() => {
  cleanup()
  if (own) Object.defineProperty(window, 'visualViewport', own)
})

const KEYBOARD = 300

function view(scroll: 'region' | 'document') {
  return (
    <AppView
      bottomBar={<div data-testid="composer">Composer</div>}
      layout="phone"
      scroll={scroll}
      tabBar={<div data-testid="tabs">Tabs</div>}
    >
      <div style={{ blockSize: 2000 }}>Conversation</div>
    </AppView>
  )
}

function checkKeyboard(scroll: 'region' | 'document') {
  const viewport = fakeViewport()
  render(view(scroll))
  const composer = screen.getByTestId('composer')
  const rest = composer.getBoundingClientRect().bottom

  viewport.set({ height: window.innerHeight - KEYBOARD })
  const edge = window.innerHeight - KEYBOARD
  expect(composer.getBoundingClientRect().bottom).toBeLessThanOrEqual(edge)
  expect(composer.getBoundingClientRect().bottom).toBeGreaterThan(edge - 40)
  expect(screen.getByTestId('tabs')).not.toBeVisible()

  // The browser pushes the page up to show the field: the bar goes with what is seen.
  viewport.set({ offsetTop: 80 })
  expect(composer.getBoundingClientRect().bottom).toBeLessThanOrEqual(edge + 80)
  expect(composer.getBoundingClientRect().bottom).toBeGreaterThan(edge + 40)

  viewport.set({ height: window.innerHeight, offsetTop: 0 })
  expect(composer.getBoundingClientRect().bottom).toBe(rest)
  expect(screen.getByTestId('tabs')).toBeVisible()
}

describe('AppView with a phone keyboard up', () => {
  it('keeps the docked bar above the keyboard', () => {
    checkKeyboard('region')
  })

  it('keeps the docked bar above the keyboard when the page scrolls', () => {
    checkKeyboard('document')
  })

  it('leaves a browser bar and a pinch zoom alone', () => {
    const viewport = fakeViewport()
    const { container } = render(view('region'))
    const root = container.querySelector('[data-slot="app-view"]')
    viewport.set({ height: window.innerHeight - 60 })
    expect(root).not.toHaveAttribute('data-keyboard')
    viewport.set({ height: window.innerHeight / 2, scale: 2 })
    expect(root).not.toHaveAttribute('data-keyboard')
  })
})
