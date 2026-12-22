// GridChrome's golden cells (packages/design/generated/grid-chrome.cells.json) against Chromium;
// see ./cells.ts. Every hairline part sits inside one chrome, so the tone and line style it
// carries reach them by inheritance.
import { describe } from 'vitest'

import '../../../ui-react/src/layout/grid/grid-chrome.css'
import table from '../../../design/generated/grid-chrome.cells.json'
import binding from '../../../ui-react/src/layout/grid/grid-chrome.binding.json'
import { checkCells, host, type Drawn } from './cells'

const el = (tag: string, className: string, ...children: Element[]): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

const mark = (className: string): SVGSVGElement => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  node.setAttribute('class', `a63-GridCrosshair ${className}`)
  return node
}

/** A chrome with its rails, a grid Container, a rule with both marks and a column guide, and a rule outside it. */
function draw(id: string): Promise<Drawn> {
  const rails = el('div', 'a63-GridChrome-rails')
  const railsRoot = el('div', 'a63-GridChrome-rails-root', rails)
  const containerRails = el('div', 'a63-Container')
  containerRails.dataset.chrome = 'grid'
  const ruleLine = el('div', 'a63-GridRule-line')
  const start = mark('a63-GridRule-crosshair-start')
  const end = mark('a63-GridRule-crosshair-end')
  const rule = el('div', 'a63-GridRule', ruleLine, el('div', 'a63-GridRule-crosshairs', start, end))
  const guide = el('span', 'a63-GridGuides-guide')
  const guides = el('div', 'a63-GridGuides', el('div', 'a63-GridGuides-frame', guide))
  const content = el('div', 'a63-GridChrome-content', containerRails, rule, guides)
  const probe = document.createElement('i')
  const root = el('div', 'a63-GridChrome', railsRoot, content, probe)
  const [tone = 'neutral', lineStyle = 'dashed'] = id.split('@')[0].split('/')
  root.dataset.tone = tone
  root.dataset.lineStyle = lineStyle
  // A rule outside any chrome, with a probe for the neutral slots it sets on itself.
  const standaloneProbe = document.createElement('i')
  const standalone = el('div', 'a63-GridRule', standaloneProbe)
  host.replaceChildren(root, standalone)
  return Promise.resolve({
    elements: {
      root,
      standalone,
      'rails-root': railsRoot,
      rails,
      content,
      'container-rails': containerRails,
      rule,
      'rule-line': ruleLine,
      crosshair: start,
      'crosshair-start': start,
      'crosshair-end': end,
      guides,
      guide,
    },
    probes: { root: probe, standalone: standaloneProbe },
  })
}

describe('GridChrome golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 1 })
})
