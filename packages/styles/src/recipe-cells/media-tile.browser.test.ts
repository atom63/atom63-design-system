// MediaTile's golden cells (packages/design/generated/media-tile.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/media-tile.cells.json'
import binding from '../../../ui-react/src/components/media-tile/media-tile.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A MediaTile as the web binding draws a cell: the tile in the cell's variant, size, caption and tone, its
 * button holding the media, picture, check, caption and the overlay (the media's ::after), and its corner and actions. Pressed marks the
 * button, muted the tile, disabled the button; hover and focus are forced.
 */
async function draw(id: string): Promise<Drawn> {
  const [variant, size, captioned, tone, state] = id.split('/')
  const probes: Record<string, HTMLElement> = {}
  const make = (tag: string, part: string, className: string) => {
    const node = document.createElement(tag)
    node.className = className
    probes[part] = document.createElement('i')
    node.append(probes[part])
    return node
  }
  const root = make('div', 'root', 'a63-MediaTile')
  root.dataset.size = size
  if (variant === 'plain') root.dataset.variant = variant
  if (captioned === 'hidden') root.dataset.caption = 'hidden'
  if (tone !== 'neutral') root.dataset.tone = tone
  if (state === 'muted') root.dataset.muted = ''
  const button = make('button', 'button', 'a63-MediaTile-button')
  if (state === 'pressed') button.dataset.pressed = ''
  if (state === 'disabled') button.dataset.disabled = ''
  const media = make('span', 'media', 'a63-MediaTile-media')
  const picture = make('span', 'picture', 'a63-MediaTile-picture')
  const check = make('span', 'check', 'a63-MediaTile-check')
  media.append(picture, check)
  const caption = make('span', 'caption', 'a63-MediaTile-caption')
  const label = make('span', 'label', 'a63-MediaTile-label')
  const description = make('span', 'description', 'a63-MediaTile-description')
  caption.append(label, description)
  button.append(media, caption)
  const corner = make('span', 'corner', 'a63-MediaTile-corner')
  const actions = make('span', 'actions', 'a63-MediaTile-actions')
  root.append(button, corner, actions)
  host.replaceChildren(root)
  if (state === 'hover') await force(root, ['hover'])
  if (state === 'focus-visible') await force(button, ['focus', 'focus-visible'])
  return {
    elements: { root, button, media, picture, check, caption, label, description, corner, actions },
    probes,
    pseudos: { overlay: { element: media, pseudo: '::after' } },
  }
}

describe('MediaTile golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 10 })
})
