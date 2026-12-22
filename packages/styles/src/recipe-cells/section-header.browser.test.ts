// SectionHeader's golden cells (packages/design/generated/section-header.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/layout/section-header.css'
import table from '../../../design/generated/section-header.cells.json'
import binding from '../../../ui-react/src/layout/section-header.binding.json'
import { checkCells, host, type Drawn } from './cells'

const el = (tag: string, className: string, attributes: Record<string, string> = {}) => {
  const node = document.createElement(tag)
  node.className = className
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value)
  return node
}

/** Two headers at the cell's axis values: a plain one, and an index-page hero in Japanese. */
async function draw(id: string): Promise<Drawn> {
  const [variant = 'primary', align = 'start'] = id.split('@')[0].split('/')
  const header = (lang?: string) => {
    const root = el('div', 'a63-SectionHeader', { 'data-variant': variant, 'data-align': align })
    if (lang) root.setAttribute('lang', lang)
    return root
  }
  const root = header()
  const title = el('h2', 'a63-SectionHeader-title')
  const description = el('p', 'a63-SectionHeader-description')
  root.append(title, description)
  const hero = header('ja')
  const heroTitle = el('h1', 'a63-SectionHeader-title a63-PageIndexHero-title')
  const heroDescription = el('p', 'a63-SectionHeader-description a63-PageIndexHero-description')
  hero.append(heroTitle, heroDescription)
  host.replaceChildren(root, hero)
  return {
    elements: {
      root,
      title,
      'title-cjk': heroTitle,
      description,
      'hero-title': heroTitle,
      'hero-description': heroDescription,
    },
    probes: {},
  }
}

describe('SectionHeader golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 4 })
})
