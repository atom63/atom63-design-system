// Card's golden cells (packages/design/generated/card.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/card.cells.json'
import binding from '../../../ui-react/src/components/card/card.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string) => {
  const node = document.createElement(tag)
  node.className = className
  return node
}
const glyph = () =>
  document.createElementNS('http://www.w3.org/2000/svg', 'svg') as unknown as HTMLElement

/**
 * A Card as the web binding draws a cell: a surface (variant and padding) holding a header with a
 * label and an action, media with an overlay scrim and bottom text, content with a title, a
 * description and tags, a footer and the cursor label with an icon; and, beside it, a link
 * wrapper around a second card. The header, content, footer, label and title carry their own axis
 * values. Hover and focus are forced through DevTools, on the card and the link at once;
 * cursor-active is the card's attribute.
 */
async function draw(id: string): Promise<Drawn> {
  const [
    variant,
    padding,
    headerPadding,
    contentPadding,
    footerPadding,
    labelTone,
    titleSize,
    footerVariant,
    stateText,
  ] = id.split('/')
  const states = stateText.split('+')
  const root = element('div', 'a63-Card')
  Object.assign(root.dataset, { slot: 'card', variant, padding })
  if (states.includes('cursor-active')) root.dataset.cursorActive = ''
  root.tabIndex = 0
  const header = element('div', 'a63-Card-header')
  header.dataset.padding = headerPadding
  const label = element('span', 'a63-Card-label')
  label.dataset.tone = labelTone
  label.textContent = 'Case study'
  const action = element('div', 'a63-Card-action')
  header.append(label, action)
  const media = element('div', 'a63-Card-media')
  const overlay = element('div', 'a63-Card-media-overlay')
  const scrim = element('div', 'a63-Card-media-overlay-scrim')
  const bottom = element('div', 'a63-Card-media-overlay-bottom')
  overlay.append(scrim, bottom)
  media.append(overlay)
  const content = element('div', 'a63-Card-content')
  content.dataset.padding = contentPadding
  const title = element('h3', 'a63-Card-title')
  title.dataset.size = titleSize
  title.textContent = 'Spatial audio'
  const description = element('p', 'a63-Card-description')
  description.textContent = 'A study of sound in space.'
  const tags = element('div', 'a63-Card-tags')
  content.append(title, description, tags)
  const footer = element('div', 'a63-Card-footer')
  footer.dataset.padding = footerPadding
  footer.dataset.variant = footerVariant
  const cursorLabel = element('span', 'a63-Card-cursor-label')
  const cursorGlyph = glyph()
  cursorLabel.append(cursorGlyph, 'Open')
  // The probes read the slots, which belong to the surface.
  const probes = { root: document.createElement('i') }
  root.append(header, media, content, footer, cursorLabel, probes.root)
  const link = element('a', 'a63-CardLink')
  link.href = '#'
  const linked = element('div', 'a63-Card')
  linked.dataset.variant = 'default'
  link.append(linked)
  host.replaceChildren(root, link)
  const forced = [
    ...(states.includes('hover') ? ['hover'] : []),
    ...(states.includes('focus-visible') ? ['focus', 'focus-visible'] : []),
  ]
  if (forced.length > 0) await force([root, link], forced)
  return {
    elements: {
      root,
      header,
      label,
      media,
      'media-overlay-scrim': scrim,
      'media-overlay-bottom': bottom,
      content,
      title,
      description,
      tags,
      footer,
      action,
      'cursor-label': cursorLabel,
      'cursor-label-glyph': cursorGlyph,
      link,
    },
    probes,
    pseudos: { wash: { element: root, pseudo: '::before' } },
  }
}

describe('Card golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
