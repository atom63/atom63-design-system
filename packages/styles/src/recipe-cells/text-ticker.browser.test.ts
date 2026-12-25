// TextTicker's golden cells (packages/design/generated/text-ticker.cells.json) against Chromium;
// see ./cells.ts.
import { afterEach, describe, expect, it } from 'vitest'
import { cdp } from 'vitest/browser'

import table from '../../../design/generated/text-ticker.cells.json'
import binding from '../../../ui-react/src/components/text-ticker/text-ticker.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const span = (className: string) => {
  const node = document.createElement('span')
  node.className = className
  return node
}

/** Emulates prefers-reduced-motion for the page, or clears it. */
async function reduceMotion(on: boolean) {
  await cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: on ? 'reduce' : '' }],
  })
}

/**
 * A marquee TextTicker as the web binding draws a cell: a line that overflows, holding its
 * text area with the truncated copy and the scrolling layer. Autoplay marks the line, as the
 * component does, and so does reduced motion (its rules hold for a line that would scroll); hover is
 * forced on the line and focus-within through a focused button inside it.
 */
async function draw(id: string): Promise<Drawn> {
  const states = id.replace(/@.*$/, '').split('+')
  const root = span('a63-TextTicker a63-TextTicker--marquee')
  root.dataset.overflowing = ''
  const viewport = span('a63-TextTicker-viewport')
  const content = span('a63-TextTicker-content')
  content.textContent = 'A line too long to fit'
  const marquee = span('a63-TextTicker-marqueeLayer')
  viewport.append(content, marquee)
  root.append(viewport)
  if (states.includes('autoplay') || states.includes('reduced-motion')) root.dataset.autoplay = ''
  const elements: Record<string, HTMLElement> = { root, viewport, content, marquee }
  const probes: Record<string, HTMLElement> = {}
  for (const [name, node] of Object.entries(elements)) {
    probes[name] = document.createElement('i')
    node.append(probes[name])
  }
  host.replaceChildren(root)
  await reduceMotion(states.includes('reduced-motion'))
  if (states.includes('hover')) await force(root, ['hover'])
  if (states.includes('focus-within')) await force(root, ['focus-within'])
  return { elements, probes }
}

afterEach(() => reduceMotion(false))

describe('TextTicker golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 6 })

  it('keeps the truncated copy and both edges under the pointer with reduced motion', async () => {
    await draw('reduced-motion')
    const root = host.querySelector<HTMLElement>('.a63-TextTicker')
    if (!root) throw new Error('No ticker')
    delete root.dataset.autoplay
    await force(root, ['hover'])
    const style = (part: string) => {
      const node = root.querySelector(`.a63-TextTicker-${part}`)
      if (!node) throw new Error(`No ${part}`)
      return getComputedStyle(node)
    }
    expect(style('content').opacity).toBe('1')
    expect(style('marqueeLayer').opacity).toBe('0')
    expect(style('viewport').maskImage).toBe('none')
  })
})
