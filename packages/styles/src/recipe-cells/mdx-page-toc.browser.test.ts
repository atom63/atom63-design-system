// MdxPageToc's golden cells (packages/design/generated/mdx-page-toc.cells.json) against Chromium;
// see ./cells.ts. The ConnectedPanel's and the Menu's stylesheets are loaded too: the trigger,
// the panel body and the menu must outrank them.
import { describe } from 'vitest'

import '../../../ui-react/src/components/connected-panel/connected-panel.css'
import '../../../ui-react/src/components/menu/menu.css'
import '../../../mdx/src/blocks/page-table-of-contents/page-table-of-contents.css'
import table from '../../../design/generated/mdx-page-toc.cells.json'
import binding from '../../../mdx/src/blocks/page-table-of-contents/page-table-of-contents.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const el = (tag: string, className: string, ...children: Element[]): HTMLElement => {
  const node = document.createElement(tag)
  node.className = className
  node.append(...children)
  return node
}

const svg = (className: string): HTMLElement => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  node.setAttribute('class', className)
  return node as unknown as HTMLElement
}

/** Every part of the contents, as the web binding draws them, with one link in the cell's layout, depth and state. */
async function draw(id: string): Promise<Drawn> {
  const [layout = 'rail', depth = '2', state = 'rest'] = id.split('@')[0].split('/')
  const link = el('a', 'mdx-toc-link')
  link.setAttribute('href', '#heading')
  link.textContent = 'Heading'
  link.dataset.layout = layout
  link.dataset.depth = depth
  link.dataset.active = String(state === 'current')
  const links = el('div', 'mdx-toc-links', link)
  const titleIcon = svg('mdx-toc-title-icon')
  const title = el('p', 'mdx-toc-title', titleIcon)
  const railNav = el('nav', 'mdx-toc-rail-nav', title, links)
  const triggerIcon = svg('mdx-toc-icon')
  const trigger = el('button', 'a63-ConnectedPanel-trigger mdx-toc-trigger', triggerIcon)
  const progress = el('span', 'mdx-toc-progress')
  const scroller = el('div', 'mdx-toc-scroller')
  const panelBody = el('div', 'a63-ConnectedPanel-body mdx-toc-panel-body', scroller)
  const indent = el('span', 'mdx-toc-menu-indent')
  const menu = el('div', 'a63-Menu-popup mdx-toc-menu', indent)
  const root = el('aside', 'mdx-toc', railNav, trigger, progress, panelBody)
  host.replaceChildren(root, menu)
  if (state === 'hover') await force(link, ['hover'])
  if (state === 'focus-visible') await force(link, ['focus-visible'])
  return {
    elements: {
      root,
      'rail-nav': railNav,
      title,
      'title-icon': titleIcon,
      links,
      link,
      trigger,
      'trigger-icon': triggerIcon,
      progress,
      'panel-body': panelBody,
      scroller,
      menu,
      'menu-indent': indent,
    },
    probes: {},
  }
}

describe('MdxPageToc golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })
})
