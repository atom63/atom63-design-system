// Avatar's golden cells (packages/design/generated/avatar.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/avatar.cells.json'
import binding from '../../../ui-react/src/components/avatar/avatar.binding.json'
import { checkCells, host, type Drawn } from './cells'

const element = (tag: string, className: string) => {
  const node = document.createElement(tag)
  node.className = className
  return node
}
const glyph = () => document.createElementNS('http://www.w3.org/2000/svg', 'svg')

/**
 * An Avatar as the web binding draws a cell, inside a group: size and shape on the frame, a ring
 * and a hue only where the cell sets them (`-` leaves them unset); a text fallback, a second
 * frame with an icon fallback, a badge with a glyph, and a group's count with an icon. The
 * loading, loaded and fallback states change which part shows, not how one looks.
 */
async function draw(id: string): Promise<Drawn> {
  const [size, shape, ring, hue] = id.split('/')
  const frame = (fallback: Node) => {
    const avatar = element('span', 'a63-Avatar')
    Object.assign(avatar.dataset, { slot: 'avatar', size, shape })
    if (ring !== '-') avatar.dataset.ring = ring
    if (hue !== '-') avatar.dataset.hue = hue
    const face = element('span', 'a63-Avatar-fallback')
    face.append(fallback)
    avatar.append(face)
    return { avatar, face }
  }
  const { avatar: root, face: fallback } = frame(document.createTextNode('YZ'))
  const iconGlyph = glyph() as unknown as HTMLElement
  const { avatar: iconFrame } = frame(iconGlyph)
  const image = element('img', 'a63-Avatar-image')
  root.prepend(image)
  const badge = element('span', 'a63-Avatar-badge')
  const badgeGlyph = glyph() as unknown as HTMLElement
  badge.append(badgeGlyph)
  root.append(badge)
  const group = element('div', 'a63-Avatar-group')
  // The count sits in a group of its own: beside sized avatars it takes their size, which the
  // native stylesheet reads from them, not from the recipe.
  const countGroup = element('div', 'a63-Avatar-group')
  const count = element('div', 'a63-Avatar-group-count')
  const countGlyph = glyph() as unknown as HTMLElement
  // As AvatarGroupCount draws a count with a `label`: the visible content in a hidden wrapper.
  const visible = element('span', '')
  visible.ariaHidden = 'true'
  visible.append(countGlyph)
  count.append(visible)
  // The probes read the slots, which belong to the frame.
  const probes = { root: document.createElement('i') }
  root.append(probes.root)
  group.append(root, iconFrame)
  countGroup.append(count)
  host.replaceChildren(group, countGroup)
  return {
    elements: {
      root,
      image,
      fallback,
      'fallback-glyph': iconGlyph,
      badge,
      'badge-glyph': badgeGlyph,
      group,
      'group-face': root,
      'group-count': count,
      'group-count-glyph': countGlyph,
    },
    probes,
    pseudos: {
      ring: { element: root, pseudo: '::before' },
      edge: { element: root, pseudo: '::after' },
    },
  }
}

describe('Avatar golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
