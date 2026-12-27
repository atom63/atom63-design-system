import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cdp, server, userEvent } from 'vitest/browser'

import '../../styles/index.css'
import { Input } from '../input'
import { AgentRegion, type AgentRegionProps } from './agent-region'

afterEach(cleanup)

/** The gap between a target and the inside of its marker, plus the outline. */
const OUTSET = 4

function region(props: AgentRegionProps = {}) {
  return (
    <AgentRegion style={{ inlineSize: 400, padding: 24 }} {...props}>
      <button style={{ display: 'block', inlineSize: 120 }} type="button">
        Name
      </button>
      <button style={{ blockSize: 40, display: 'block', marginBlockStart: 40 }} type="button">
        Visibility
      </button>
    </AgentRegion>
  )
}
const button = (name: string) => screen.getByRole('button', { name })
const marker = () => document.querySelector<HTMLElement>('[data-slot="agent-region-marker"]')
const frame = () => act(() => new Promise(resolve => requestAnimationFrame(() => resolve())))

function expectAround(element: HTMLElement) {
  const box = marker()?.getBoundingClientRect()
  const target = element.getBoundingClientRect()
  expect(box?.left).toBeCloseTo(target.left - OUTSET, 0)
  expect(box?.right).toBeCloseTo(target.right + OUTSET, 0)
  expect(box?.top).toBeCloseTo(target.top - OUTSET, 0)
  expect(box?.bottom).toBeCloseTo(target.bottom + OUTSET, 0)
}

describe('AgentRegion marker', () => {
  it('sits around its target in both directions', () => {
    for (const dir of ['ltr', 'rtl']) {
      const { rerender, unmount } = render(region({ dir }))
      rerender(region({ dir, target: button('Visibility') }))
      expectAround(button('Visibility'))
      unmount()
    }
  })

  it('travels to the next target and stays on one that moves', async () => {
    const { rerender } = render(region())
    rerender(region({ target: button('Name') }))
    expectAround(button('Name'))
    rerender(region({ target: button('Visibility') }))
    const travelling = marker()
      ?.getAnimations()
      .map(a => (a as CSSTransition).transitionProperty)
    expect(travelling).toContain('translate')
    await vi.waitFor(() => expect(marker()).not.toHaveAttribute('data-travelling'))
    expectAround(button('Visibility'))

    button('Visibility').style.marginBlockStart = '90px'
    await frame()
    await frame()
    expectAround(button('Visibility'))
  })

  it('goes around the box a field draws, not the bare input in it', () => {
    const form = (target?: Element) => (
      <AgentRegion target={target}>
        <Input aria-label="Name" />
      </AgentRegion>
    )
    const { container, rerender } = render(form())
    rerender(form(screen.getByRole('textbox')))
    const box = container.querySelector<HTMLElement>('[data-slot="input-control"]')
    if (!box) throw new Error('no box')
    expectAround(box)
  })

  it('fades out and unmounts without a target', async () => {
    const { rerender } = render(region())
    rerender(region({ target: button('Name') }))
    rerender(region({ target: null }))
    expect(marker()).toHaveAttribute('data-leaving')
    await vi.waitFor(() => expect(marker()).toBeNull())
  })
})

describe('AgentRegion take over', () => {
  it('takes over on a press and on a key', async () => {
    const onTakeOver = vi.fn()
    render(region({ onTakeOver }))
    await userEvent.click(button('Name'))
    expect(onTakeOver).toHaveBeenCalledTimes(1)
    await userEvent.keyboard('a')
    expect(onTakeOver).toHaveBeenCalledTimes(2)
  })

  // Only the DevTools protocol can put text in without a key, and only Chromium speaks it.
  it.runIf(server.browser === 'chromium')('takes over on text that no key put in', async () => {
    const onTakeOver = vi.fn()
    render(
      <AgentRegion onTakeOver={onTakeOver}>
        <Input aria-label="Name" />
      </AgentRegion>
    )
    screen.getByRole('textbox').focus()
    await cdp().send('Input.insertText', { text: 'Atlas' })
    expect(onTakeOver).toHaveBeenCalled()
  })

  it('takes over on a click with no pointer, and not on one a script sends', async () => {
    const onTakeOver = vi.fn()
    render(region({ onKeyDownCapture: event => event.stopPropagation(), onTakeOver }))
    button('Name').click()
    expect(onTakeOver).not.toHaveBeenCalled()
    button('Name').focus()
    await userEvent.keyboard('{Enter}')
    expect(onTakeOver.mock.calls.map(([event]) => (event as Event).type)).toContain('click')
  })

  it('does not take over on Tab or a modifier key', async () => {
    const onTakeOver = vi.fn()
    render(region({ onTakeOver }))
    await userEvent.keyboard('{Tab}{Tab}{Shift}{Control>}c{/Control}')
    expect(onTakeOver).not.toHaveBeenCalled()
  })
})
