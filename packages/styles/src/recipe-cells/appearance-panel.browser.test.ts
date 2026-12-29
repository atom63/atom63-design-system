// AppearancePanel's golden cells (packages/design/generated/appearance-panel.cells.json) against
// Chromium; see ./cells.ts.
import { afterEach, describe, expect, it } from 'vitest'

import table from '../../../design/generated/appearance-panel.cells.json'
import binding from '../../../ui-react/src/theme/appearance/appearance-panel.binding.json'
import { checkCells, host, type Drawn } from './cells'

/**
 * An AppearancePanel as the web binding draws a cell: the panel and its sections, a section with
 * its header (title and value), a range control's value, and one of each preview card. The font,
 * type scale and radius come from the cell id (`font/typeScale/radius/state`).
 */
function draw(id: string): Promise<Drawn> {
  const [font = 'theme', typeScale = 'normal', radius = 'default'] = id.split('/')
  const el = (className: string, tag = 'div') => {
    const made = document.createElement(tag)
    made.className = className
    return made
  }
  const root = el('a63-AppearancePanel')
  const sections = el('a63-AppearancePanel-sections')
  const section = el('a63-AppearanceSection', 'section')
  const header = el('a63-AppearanceSection-header')
  const title = el('a63-AppearanceSection-title', 'span')
  title.textContent = 'Mode'
  const value = el('a63-AppearanceSection-value', 'span')
  value.textContent = 'Auto'
  const rangeValue = el('a63-AppearanceSection-value a63-RangeTokenControl-value', 'span')
  rangeValue.textContent = '40%'
  header.append(title, value, rangeValue)
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', 'a63-AppearancePreview-mode')
  const outline = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
  outline.setAttribute('class', 'a63-AppearancePreview-outline')
  svg.append(outline)
  const fontPreview = el('a63-AppearancePreview a63-AppearancePreview-font', 'span')
  fontPreview.dataset.font = font
  fontPreview.textContent = 'Aa'
  const typeScalePreview = el('a63-AppearancePreview a63-AppearancePreview-type-scale', 'span')
  const glyph = el('a63-AppearancePreview-type-glyph', 'span')
  glyph.dataset.scale = typeScale
  glyph.textContent = 'Aa'
  const lines = el('a63-AppearancePreview-type-lines', 'span')
  const line = el('a63-AppearancePreview-type-line', 'span')
  const lineShort = el(
    'a63-AppearancePreview-type-line a63-AppearancePreview-type-line-short',
    'span'
  )
  lines.append(line, lineShort)
  typeScalePreview.append(glyph, lines)
  const radiusPreview = el('a63-AppearancePreview-radius', 'span')
  const corner = el('a63-AppearancePreview-corner', 'span')
  corner.dataset.radius = radius
  radiusPreview.append(corner)
  const themePreview = el('a63-AppearancePreview a63-AppearancePreview-theme', 'span')
  const themeSample = el('a63-Button', 'span')
  themeSample.dataset.variant = 'primary'
  themeSample.dataset.size = 'xs'
  const themeSampleProbe = el('', 'i')
  themeSample.append(themeSampleProbe)
  themePreview.append(themeSample)
  section.append(header, svg, fontPreview, typeScalePreview, radiusPreview, themePreview)
  sections.append(section)
  root.append(sections)
  host.replaceChildren(root)
  return Promise.resolve({
    elements: {
      root,
      sections,
      section,
      header,
      title,
      value,
      'range-value': rangeValue,
      preview: fontPreview,
      'mode-preview': svg as unknown as HTMLElement,
      'mode-outline': outline as unknown as HTMLElement,
      'font-preview': fontPreview,
      'type-scale-preview': typeScalePreview,
      'type-glyph': glyph,
      'type-lines': lines,
      'type-line': line,
      'type-line-short': lineShort,
      'radius-preview': radiusPreview,
      corner,
      'theme-preview': themePreview,
      'theme-sample': themeSample,
    },
    probes: { 'theme-sample': themeSampleProbe },
  })
}

describe('AppearancePanel golden cells match Chromium', () => {
  checkCells(table, binding, draw, { atLeast: 10 })

  // Aqua's pale gel Button once made its own preview pale and pill-shaped beside three solid ones.
  describe('previews every theme on the same solid fill and label', () => {
    afterEach(() => document.documentElement.removeAttribute('data-a63-theme'))
    const sample = async (theme: string) => {
      document.documentElement.setAttribute('data-a63-theme', theme)
      const { elements } = await draw('theme/normal/default/rest')
      const { backgroundColor, color } = getComputedStyle(elements['theme-sample'])
      return { backgroundColor, color }
    }
    it.each(['aqua', 'macos', 'retro', 'terminal', 'windows'])('%s', async theme => {
      expect(await sample(theme)).toEqual(await sample('modern'))
    })
  })
})
