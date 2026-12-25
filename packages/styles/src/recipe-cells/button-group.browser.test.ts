// ButtonGroup's golden cells (packages/design/generated/button-group.cells.json) against Chromium; see ./cells.ts.
import { describe, expect, it } from 'vitest'

import table from '../../../design/generated/button-group.cells.json'
import binding from '../../../ui-react/src/components/button-group/button-group.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A ButtonGroup as the web binding draws a cell: the group in the cell's size, holding a quiet
 * (outline) Button, a loud (raised) Button, a solid (default) Button, a separator and a text cell. A focus-within cell
 * forces keyboard focus on the loud Button, which is also the group's focused child. The
 * members' slots are the Button's, read under the Button's prefix.
 */
async function draw(id: string): Promise<Drawn> {
  const [size, state] = id.split('/')
  const probes: Record<string, HTMLElement> = {}
  const probe = (node: HTMLElement, part: string) => {
    probes[part] = document.createElement('i')
    node.append(probes[part])
  }
  const root = document.createElement('div')
  root.className = 'a63-ButtonGroup'
  root.dataset.slot = 'button-group'
  root.dataset.orientation = 'horizontal'
  root.dataset.size = size
  probe(root, 'root')
  const button = (variant: string) => {
    const node = document.createElement('button')
    node.className = 'a63-Button'
    node.dataset.button = ''
    node.dataset.slot = 'button'
    node.dataset.variant = variant
    return node
  }
  const quiet = button('outline')
  probe(quiet, 'quiet-member')
  const loud = button('raised')
  probe(loud, 'member')
  const solid = button('default')
  probe(solid, 'solid-member')
  const separator = document.createElement('div')
  separator.className = 'a63-ButtonGroup-separator'
  separator.dataset.slot = 'button-group-separator'
  separator.dataset.orientation = 'vertical'
  const text = document.createElement('div')
  text.className = 'a63-ButtonGroup-text'
  text.dataset.slot = 'button-group-text'
  root.append(quiet, loud, solid, separator, text)
  host.replaceChildren(root)
  if (state === 'focus-within') await force(loud, ['focus', 'focus-visible'])
  return {
    elements: {
      root,
      child: loud,
      member: loud,
      'quiet-member': quiet,
      'loud-member': loud,
      'solid-member': solid,
      text,
      separator,
    },
    probes,
  }
}

describe('ButtonGroup golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 40 })

  it('fills a quiet member while it is pressed as it does while it stays selected', async () => {
    const { elements } = await draw('md/rest')
    const quiet = elements['quiet-member'] as HTMLElement
    quiet.style.transition = 'none'
    const rest = getComputedStyle(quiet).backgroundColor
    quiet.setAttribute('aria-pressed', 'true')
    const selected = getComputedStyle(quiet).backgroundColor
    quiet.removeAttribute('aria-pressed')
    await force(quiet, ['active'])
    expect(selected).not.toBe(rest)
    expect(getComputedStyle(quiet).backgroundColor).toBe(selected)
  })
})
