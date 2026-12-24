// MdxMediaPlaceholder's golden cells (packages/design/generated/mdx-media-placeholder.cells.json)
// against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import '../../../mdx/src/blocks/media-placeholder/media-placeholder.css'
import table from '../../../design/generated/mdx-media-placeholder.cells.json'
import binding from '../../../mdx/src/blocks/media-placeholder/media-placeholder.binding.json'
import { checkCells, host, type Drawn } from './cells'

/** A placeholder as the web binding draws it: the frame, the icon, the kind and the label. */
function draw(): Promise<Drawn> {
  const root = document.createElement('div')
  root.className = 'mdx-media-placeholder mdx-frame-panel'
  const icon = document.createElement('span')
  icon.className = 'mdx-media-placeholder-icon'
  const text = document.createElement('div')
  text.className = 'mdx-media-placeholder-text'
  const kind = document.createElement('span')
  kind.className = 'mdx-media-placeholder-kind'
  kind.textContent = 'image placeholder'
  const label = document.createElement('span')
  label.className = 'mdx-media-placeholder-label'
  label.textContent = 'The token pipeline, from source to screen'
  text.append(kind, label)
  root.append(icon, text)
  host.replaceChildren(root)
  return Promise.resolve({ elements: { root, icon, text, kind, label }, probes: {} })
}

describe('MdxMediaPlaceholder golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })
})
