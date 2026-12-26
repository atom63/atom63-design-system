// When the placeholder shows, measured in a browser: jsdom runs no CSS animation.
import '@atom63/styles'
import '../../styles/index.css'

import { act, render, screen } from '@testing-library/react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { commands } from 'vitest/browser'

import { Spinner } from '../spinner'
import { LoadingRegion } from './loading-region'

declare module 'vitest/browser' {
  interface BrowserCommands {
    emulateReducedMotion(value: 'reduce' | null): Promise<void>
  }
}

const token = (name: string) =>
  Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name))
const DELAY = token('--a63-motion-loading-delay')
const HOLD = token('--a63-motion-loading-hold')

const ui = (loading: boolean) => (
  <LoadingRegion data-testid="region" fallback={<Spinner />} loading={loading}>
    Content
  </LoadingRegion>
)
const region = () => screen.getByTestId('region')
const showsContent = () => region().textContent === 'Content'
const opacity = () => getComputedStyle(region()).opacity

/** Puts the region's clock at `ms` from its first paint, so the tests do not race real time. */
function at(ms: number) {
  const [animation] = region().getAnimations()
  if (!animation) throw new Error('the region runs no animation')
  animation.pause()
  animation.currentTime = ms
  return animation
}

/** Lets the clock run on to its end. */
async function runOut(animation: Animation) {
  await act(async () => {
    animation.finish()
    await animation.finished
  })
}

describe('LoadingRegion', () => {
  it('takes its times from the tokens', () => {
    render(ui(true))
    const timing = region().getAnimations()[0]?.effect?.getComputedTiming()
    expect(timing).toMatchObject({ delay: 300, duration: 500 })
    expect([DELAY, HOLD]).toEqual([300, 500])
  })

  it('never shows the placeholder of a load that ends before the delay', () => {
    const { rerender } = render(ui(true))
    at(DELAY - 1)
    expect(opacity()).toBe('0')
    rerender(ui(false))
    expect(showsContent()).toBe(true)
    expect(opacity()).toBe('1')
    expect(region()).not.toHaveAttribute('aria-busy')
  })

  it('is in the accessibility tree while it is unseen', () => {
    render(ui(true))
    at(0)
    expect(opacity()).toBe('0')
    expect(region()).toHaveAttribute('aria-busy', 'true')
    expect(region().checkVisibility({ visibilityProperty: true })).toBe(true)
    expect(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument()
  })

  it('keeps a placeholder that was seen for the minimum time', async () => {
    const { rerender } = render(ui(true))
    const clock = at(DELAY + 1)
    expect(opacity()).toBe('1')
    rerender(ui(false))
    expect(showsContent()).toBe(false)
    expect(region()).toHaveAttribute('aria-busy', 'true')
    await runOut(clock)
    expect(showsContent()).toBe(true)
    expect(region()).not.toHaveAttribute('aria-busy')
  })

  it('shows the content at once when the placeholder has been up long enough', async () => {
    const { rerender } = render(ui(true))
    await runOut(at(DELAY + HOLD))
    expect(opacity()).toBe('1')
    expect(showsContent()).toBe(false)
    rerender(ui(false))
    expect(showsContent()).toBe(true)
  })

  it('keeps the placeholder up when the load restarts during the hold', async () => {
    const { rerender } = render(ui(true))
    const clock = at(DELAY + 1)
    rerender(ui(false))
    rerender(ui(true))
    await runOut(clock)
    expect(showsContent()).toBe(false)
    expect(opacity()).toBe('1')
    rerender(ui(false))
    expect(showsContent()).toBe(true)
  })

  it('waits out the delay again when a finished load restarts', () => {
    const { rerender } = render(ui(true))
    at(DELAY - 1)
    rerender(ui(false))
    rerender(ui(true))
    at(DELAY - 1)
    expect(opacity()).toBe('0')
  })

  it('shows the content when the region is hidden during the hold', async () => {
    const { rerender } = render(ui(true))
    // Read before the region is hidden: a cancelled animation gets a new promise, still pending.
    const ended = at(DELAY + 1).finished.catch(() => undefined)
    rerender(ui(false))
    await act(async () => {
      region().style.display = 'none'
      await ended
    })
    expect(showsContent()).toBe(true)
  })

  it('goes away quietly when it unmounts during the hold', async () => {
    const { rerender, unmount } = render(ui(true))
    const clock = at(DELAY + 1)
    rerender(ui(false))
    const ended = clock.finished.catch(() => 'cancelled')
    unmount()
    clock.cancel()
    expect(await ended).toBe('cancelled')
  })

  it('counts a server-rendered placeholder from its first paint, not from hydration', async () => {
    const host = document.createElement('div')
    document.body.append(host)
    host.innerHTML = renderToString(ui(true))
    const clock = at(DELAY + 1)
    expect(opacity()).toBe('1')
    const root = await act(async () => hydrateRoot(host, ui(true)))
    act(() => root.render(ui(false)))
    expect(showsContent()).toBe(false)
    await runOut(clock)
    expect(showsContent()).toBe(true)
    act(() => root.unmount())
    host.remove()
  })

  it('keeps both times under reduced motion', async () => {
    await commands.emulateReducedMotion('reduce')
    try {
      const { rerender } = render(ui(true))
      const timing = region().getAnimations()[0]?.effect?.getComputedTiming()
      expect(timing).toMatchObject({ delay: DELAY, duration: HOLD })
      at(DELAY - 1)
      expect(opacity()).toBe('0')
      at(DELAY + 1)
      expect(opacity()).toBe('1')
      rerender(ui(false))
      expect(showsContent()).toBe(false)
    } finally {
      await commands.emulateReducedMotion(null)
    }
  })
})
