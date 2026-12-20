// MdxImageCompare's golden cells (packages/design/generated/mdx-image-compare.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/image-compare/image-compare.css'
import table from '../../../design/generated/mdx-image-compare.cells.json'
import binding from '../../../mdx/src/blocks/image-compare/image-compare.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const el = (tag: string, className: string, ...children: Element[]): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

/** A comparison with no text, as the web binding draws it, in the cell's orientation and state. */
async function draw(id: string): Promise<Drawn> {
  const [orientation = 'horizontal', state = 'rest'] = id.split('@')[0].split('/')
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  icon.setAttribute('class', 'mdx-image-compare-handle-icon')
  const bar = el('div', 'mdx-image-compare-handle-bar')
  bar.dataset.orientation = orientation
  const knob = el('div', 'mdx-image-compare-handle-knob', icon)
  const slider = el('div', '', bar, knob)
  slider.setAttribute('role', 'slider')
  slider.tabIndex = 0
  const skeleton = el('div', 'mdx-image-compare-skeleton')
  const label = el('span', 'mdx-image-compare-label')
  label.textContent = 'Before'
  const labels = el('div', 'mdx-image-compare-labels', label)
  const stage = el('div', 'mdx-image-compare-stage', skeleton, slider, labels)
  const root = el('figure', 'mdx-image-compare', stage)
  host.replaceChildren(root)
  if (state === 'hover') await force(knob, ['hover'])
  if (state === 'pressed') await force(knob, ['active'])
  if (state === 'focus-visible') await force(slider, ['focus-visible'])
  return {
    elements: {
      root,
      stage,
      'bare-stage': stage,
      skeleton,
      labels,
      label,
      'handle-bar': bar,
      knob,
      'knob-icon': icon as unknown as HTMLElement,
    },
    probes: {},
  }
}

describe('MdxImageCompare golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 6 })
})
