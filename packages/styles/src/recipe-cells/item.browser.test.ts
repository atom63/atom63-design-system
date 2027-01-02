// Item's golden cells (packages/design/generated/item.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/item.cells.json'
import binding from '../../../ui-react/src/components/item/item.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string) => {
  const node = document.createElement(tag)
  node.className = className
  return node
}
const glyph = () =>
  document.createElementNS('http://www.w3.org/2000/svg', 'svg') as unknown as HTMLElement

/**
 * An Item as the web binding draws a cell: a row rendered as a button (a row that acts), beside a
 * group with a caption, a note and a separator, holding media with an icon, content (title, meta,
 * and a description with a link), actions with an icon, and header and footer bands. The variant,
 * size and tone go on the row, the media's axes on the media and the group's on the group. Hover
 * and focus are forced through DevTools, hover on the row and the description's link at once;
 * selected and current are the row's attributes.
 */
async function draw(id: string): Promise<Drawn> {
  const [
    variant,
    size,
    tone,
    mediaVariant,
    mediaAspect,
    mediaHue,
    groupVariant,
    groupSurface,
    stateText,
  ] = id.split('/')
  const states = stateText.split('+')
  const group = element('div', 'a63-ItemGroup')
  Object.assign(group.dataset, { slot: 'item-group', variant: groupVariant, surface: groupSurface })
  const label = element('div', 'a63-ItemGroupLabel')
  label.textContent = 'Account'
  const note = element('p', 'a63-ItemGroupDescription')
  note.textContent = 'Shown to you only.'
  const root = element('button', 'a63-Item')
  root.type = 'button'
  Object.assign(root.dataset, { slot: 'item', variant, size, tone })
  if (states.includes('selected')) root.dataset.selected = ''
  if (states.includes('current')) root.setAttribute('aria-current', 'page')
  const media = element('div', 'a63-ItemMedia')
  Object.assign(media.dataset, { slot: 'item-media', variant: mediaVariant, aspect: mediaAspect })
  if (mediaHue !== '-') media.dataset.hue = mediaHue
  const mediaGlyph = glyph()
  media.append(mediaGlyph)
  const content = element('div', 'a63-ItemContent')
  const title = element('div', 'a63-ItemTitle')
  title.textContent = 'Notifications'
  const meta = element('span', 'a63-ItemMeta')
  meta.textContent = '3'
  const description = element('p', 'a63-ItemDescription')
  const link = element('a', '')
  link.href = '#'
  link.textContent = 'Settings'
  description.append('Alerts and sounds. ', link)
  content.append(title, meta, description)
  const actions = element('div', 'a63-ItemActions')
  const actionGlyph = glyph()
  actions.append(actionGlyph)
  const header = element('div', 'a63-ItemHeader')
  const footer = element('div', 'a63-ItemFooter')
  // The probes read the slots: the root's, and the media's own (its hue pair).
  const probes = { root: document.createElement('i'), media: document.createElement('i') }
  media.append(probes.media)
  root.append(header, media, content, actions, footer, probes.root)
  const separator = element('div', 'a63-ItemSeparator')
  // The row stands outside the group: an inset group squares the corners of its own rows, which
  // the native stylesheet does, not the recipe.
  group.append(separator)
  host.replaceChildren(label, group, note, root)
  const forced = [
    ...(states.includes('hover') ? ['hover'] : []),
    ...(states.includes('focus-visible') ? ['focus', 'focus-visible'] : []),
  ]
  if (forced.length > 0) await force(forced.includes('hover') ? [root, link] : root, forced)
  return {
    elements: {
      root,
      glyph: actionGlyph,
      media,
      'media-glyph': mediaGlyph,
      content,
      title,
      meta,
      description,
      'description-link': link,
      actions,
      header,
      footer,
      group,
      'group-label': label,
      'group-description': note,
      separator,
    },
    pseudos: { plate: { element: root, pseudo: '::after' } },
    probes,
  }
}

describe('Item golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
