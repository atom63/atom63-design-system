/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * MDX blocks are laid out by the width they are given, not by the viewport.
 * A reader app puts them in a column beside a sidebar or a rail, so at a
 * 768px viewport the column can be ~410px wide: a `md:grid-cols-2` block
 * splits there and squeezes its text until lines overlap. Layout changes
 * (columns, direction, show/hide, aspect) use container queries (`@container`
 * on the block, `@md:` / `@xl:` inside). Viewport variants stay fine for
 * things that follow the device, such as touch target sizes or type size.
 */
const VIEWPORT_LAYOUT =
  /(?<![\w@-])(?:sm|md|lg|xl|2xl):(?:grid-cols-|grid-rows-|\[grid-template|flex-row|flex-col|hidden\b|block\b|grid\b|flex\b|inline-flex\b|aspect-)/g

const root = path.dirname(fileURLToPath(import.meta.url))

// Page shells lay out the page itself, so the viewport is their container.
const PAGE_SHELLS = new Set([
  'blocks/mdx-page-skeleton/mdx-page-skeleton.tsx',
  'blocks/page-table-of-contents/page-table-of-contents.tsx',
])

function sources(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) sources(full, acc)
    else if (/\.tsx?$/.test(entry.name) && !/\.(test|stories)\.tsx?$/.test(entry.name))
      acc.push(full)
  }
  return acc
}

describe('MDX block layout', () => {
  it('switches layout on container width, not viewport width', () => {
    const found: string[] = []
    for (const file of sources(root)) {
      if (PAGE_SHELLS.has(path.relative(root, file).split(path.sep).join('/'))) continue
      const text = readFileSync(file, 'utf8')
      for (const match of text.matchAll(VIEWPORT_LAYOUT)) {
        found.push(`${path.relative(root, file)}: ${match[0]}`)
      }
    }
    expect(found).toEqual([])
  })
})
