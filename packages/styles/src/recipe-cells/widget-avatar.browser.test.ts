// WidgetAvatar's golden cells (packages/design/generated/widget-avatar.cells.json) against
// Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../ui-react/src/components/avatar/avatar.css'
import '../../../ui-react/src/widgets/primitives/widget-avatar.css'
import table from '../../../design/generated/widget-avatar.cells.json'
import binding from '../../../ui-react/src/widgets/primitives/widget-avatar.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const element = (tag: string, className: string) => {
  const node = document.createElement(tag)
  node.className = className
  return node
}

/**
 * WidgetAvatar as the web binding draws a cell: the box in its size holding the ui-react Avatar
 * face, the busy ring, the shuffle control with its glyph and the presence dot. Busy marks the
 * box, outlined the face; hover is forced on the box and focus-visible on the shuffle.
 */
async function draw(id: string): Promise<Drawn> {
  const [size, state = 'rest'] = id.split('/')
  const root = element('div', 'a63-WidgetAvatar')
  root.dataset.widgetAvatarSize = size
  const avatar = element('span', 'a63-Avatar a63-WidgetAvatar-avatar')
  const busyRing = element('span', 'a63-WidgetAvatar-busyRing')
  const shuffle = element('button', 'a63-WidgetAvatar-shuffle')
  const shuffleIcon = element('span', 'a63-WidgetAvatar-shuffleIcon')
  shuffle.append(shuffleIcon)
  const status = element('span', 'a63-WidgetAvatar-status')
  root.append(avatar, busyRing, shuffle, status)
  if (state === 'busy') root.dataset.busy = ''
  if (state === 'outlined') avatar.dataset.outline = ''
  const probes = { root: element('i', ''), avatar: element('i', '') }
  root.append(probes.root)
  avatar.append(probes.avatar)
  host.replaceChildren(root)
  if (state === 'hover') await force(root, ['hover'])
  if (state === 'focus-visible') await force(shuffle, ['focus-visible'])
  return {
    elements: { root, avatar, 'busy-ring': busyRing, shuffle, 'shuffle-icon': shuffleIcon, status },
    probes,
  }
}

describe('WidgetAvatar golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 20 })
})
