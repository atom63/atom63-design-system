import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { declarations } from '../../../test/inform-css'
import { InformFlyoutStack } from './flyout-stack'

function renderStack(count = 3, props: Record<string, unknown> = {}): HTMLElement {
  render(
    <InformFlyoutStack {...props}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          card {index}
          <button type="button">action {index}</button>
        </div>
      ))}
    </InformFlyoutStack>
  )
  return screen.getByTestId('inform-flyout-stack')
}

/** A rule's declarations with the spaces Prettier wraps inside parentheses removed. */
function tight(selector: string): Record<string, string> {
  return Object.fromEntries(
    Object.entries(declarations(selector)).map(([property, value]) => [
      property,
      value.replace(/\(\s+/g, '(').replace(/\s+\)/g, ')'),
    ])
  )
}

function items(stack: HTMLElement): HTMLElement[] {
  return [...stack.querySelectorAll<HTMLElement>('[data-slot="inform-flyout-item"]')]
}

describe('InformFlyoutStack', () => {
  it('passes a supplied inset to the stylesheet, and leaves the recipe inset otherwise', () => {
    expect(
      renderStack(1, { offset: '6rem' }).style.getPropertyValue('--inform-flyout-offset')
    ).toBe('6rem')
    cleanup()
    expect(renderStack(1).style.getPropertyValue('--inform-flyout-offset')).toBe('')
  })

  it.each([
    ['bottom-right', 'bottom'],
    ['bottom-left', 'bottom'],
    ['top-right', 'top'],
    ['top-left', 'top'],
  ] as const)('anchors to %s', (placement, edge) => {
    const stack = renderStack(1, { offset: '2rem', placement })
    const anchor = placement.startsWith('top') ? "^='top'" : "^='bottom'"

    expect(stack).toHaveAttribute('data-placement', placement)
    expect(declarations(`.a63-InformFlyoutStack[data-placement${anchor}]`)[edge]).toBe(
      'var(--inform-flyout-offset, var(--inform-corner-flyout-edge))'
    )
  })

  it('takes its geometry from the recipe', () => {
    expect(declarations('.a63-InformFlyoutStack')).toMatchObject({
      '--inform-corner-flyout-edge': 'var(--a63-space-4)',
      '--inform-corner-flyout-peek': '14px',
      '--inform-corner-flyout-scale-step': '0.05',
      '--inform-corner-flyout-gap': 'var(--a63-spacing-item)',
    })
  })

  it('defaults to the bottom-right corner', () => {
    expect(renderStack(1)).toHaveAttribute('data-placement', 'bottom-right')
  })

  /*
   * Children stay in priority order in the DOM — the order a screen reader
   * announces them — while the front card paints over the ones behind it.
   * Sorting the DOM to get that paint order would trade the reading order away.
   */
  it('keeps DOM order and paints the front card on top', () => {
    const stack = renderStack(3)

    expect(stack.textContent).toContain('card 0')
    expect(stack.style.getPropertyValue('--inform-flyout-count')).toBe('3')
    expect(items(stack).map(item => item.style.getPropertyValue('--inform-flyout-index'))).toEqual([
      '0',
      '1',
      '2',
    ])
    expect(declarations('.a63-InformFlyoutStack-item')['z-index']).toBe(
      'calc(var(--inform-flyout-count, 1) - var(--inform-flyout-index))'
    )
  })

  /*
   * Collapsed, cards behind the front one are scaled down so they read as a
   * stack rather than a list — the visual the pattern borrows from toasts —
   * and each peeks out from behind the one in front.
   */
  it('narrows and peeks the cards behind the front one when collapsed', () => {
    expect(tight('.a63-InformFlyoutStack-item')).toMatchObject({
      '--inform-flyout-shift':
        'calc(var(--inform-flyout-index) * var(--inform-corner-flyout-peek))',
      '--inform-flyout-scale':
        'calc(1 - var(--inform-flyout-index) * var(--inform-corner-flyout-scale-step))',
    })
  })

  it('expands on hover and collapses again on leave', () => {
    const stack = renderStack(3)

    fireEvent.mouseEnter(stack)
    expect(stack).toHaveAttribute('data-expanded')
    expect(
      declarations('.a63-InformFlyoutStack[data-expanded] .a63-InformFlyoutStack-item')
    ).toMatchObject({ '--inform-flyout-scale': '1' })

    fireEvent.mouseLeave(stack)
    expect(stack).not.toHaveAttribute('data-expanded')
  })

  /*
   * Hover alone would strand a keyboard: the cards behind the front one hold
   * their own actions, so focus has to expand the stack too.
   */
  it('expands when focus moves inside it', () => {
    const stack = renderStack(3)

    screen.getByRole('button', { name: 'action 2' }).focus()
    fireEvent.focus(stack)

    expect(stack).toHaveAttribute('data-expanded')
  })

  /*
   * Regression: cards are keyed by message id, so dismissing one swaps every
   * card node below it while these wrappers stay put. Measuring or observing
   * the card instead left the observer on a detached node and the heights
   * stale — two dismissals in a row produced a 26px gap where 8px belonged.
   */
  it('keeps one persistent wrapper per slot for measuring', () => {
    const stack = renderStack(3)
    const before = items(stack)

    // Swapping the children must not replace the wrappers.
    fireEvent.mouseEnter(stack)
    const after = items(stack)

    expect(after).toHaveLength(3)
    expect(after[0]).toBe(before[0])
    expect(after[1]).toBe(before[1])
  })

  it('does not swallow pointer events outside its cards', () => {
    const stack = renderStack(2)

    expect(stack).toHaveClass('a63-InformFlyoutStack')
    for (const item of items(stack)) expect(item).toHaveClass('a63-InformFlyoutStack-item')
    expect(declarations('.a63-InformFlyoutStack')['pointer-events']).toBe('none')
    expect(declarations('.a63-InformFlyoutStack-item')['pointer-events']).toBe('auto')
  })
})
