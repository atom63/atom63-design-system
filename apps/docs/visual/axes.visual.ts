import { expect, test } from '@playwright/test'
import { MODES, openSet, SETS } from './theme-review'

/*
 * The theme gives the default and the user's choice wins, in every component. The token tests in
 * `@atom63/styles` prove that an axis moves its tokens; this proves that the components read them.
 * It sets each personalization axis on the page the way `applyPersonalization` does and names what
 * stands still in any theme: an element that keeps a corner, a font, a text size or a gap written as
 * a literal, and a row whose colours ignore the surface, the tint, the brand or the panel. It reads
 * computed styles, so it needs no baseline.
 */

type Finding = { axis: string; element: string; row: string; themes: string[]; value: string }
type Result = { findings: Finding[]; read: Record<string, number>; used: string[] }

type Exception = { seenIn: (typeof SETS)[number]['title']; why: string }

const WIDGET_UNIT = 'widgets are drawn in their own unit, set by the size of the card'
const WIDGET = '[class*="a63-Widget"], [class*="a63-Widget"] *'

/**
 * What stands still on purpose, by axis and selector. An exception that hides nothing in the set it
 * names fails, so the list only holds real ones.
 */
const FIXED: Readonly<Record<string, Readonly<Record<string, Exception>>>> = {
  brand: {
    '.a63-ColorSlider .a63-Slider-thumb': {
      seenIn: 'Panels',
      why: 'shows the brand the control has chosen, not the one on the page',
    },
  },
  density: {
    '.a63-ColorSlider .a63-Slider-control': {
      seenIn: 'Panels',
      why: 'half the thumb, which it travels in from each end, not a gap',
    },
    '.a63-Command-viewport': {
      seenIn: 'Full screen',
      why: 'how far down the page the palette opens, not a gap inside it',
    },
    '.a63-Dialog-viewport': {
      seenIn: 'Full screen',
      why: 'the strip of page left above the dialog, not a gap inside it',
    },
    '.a63-Drawer-viewport': {
      seenIn: 'Panels',
      why: 'the strip of page left above the drawer, not a gap inside it',
    },
    '.a63-Menubar-scroller, .a63-Tabs-scroller': {
      seenIn: 'Components',
      why: 'room for touch targets, taken back by a negative margin',
    },
    [WIDGET]: { seenIn: 'Widgets', why: WIDGET_UNIT },
  },
  font: {
    '.a63-AppearancePreview-font': {
      seenIn: 'Panels',
      why: 'shows what each font option looks like',
    },
    '.mdx-credits-label': { seenIn: 'MDX', why: 'film credits are set in the serif in every font' },
  },
  radius: {
    '.a63-AgentRegion-marker': {
      seenIn: 'Components',
      why: "copies its target's corner on the next frame, after this check has read it",
    },
    '.a63-AppearancePreview-corner': {
      seenIn: 'Panels',
      why: 'shows what each radius option looks like',
    },
    '.a63-Toast--inverse, .a63-Toast--inverse > [data-button]': {
      seenIn: 'Components',
      why: 'a pill by shape; 20px is half of one line, so a taller toast does not grow rounder',
    },
  },
  'type-scale': {
    '.a63-Avatar-fallback': { seenIn: 'Components', why: 'initials are sized by the avatar' },
    '.mermaid-diagram svg text': {
      seenIn: 'MDX',
      why: 'the diagram is laid out around text of this size',
    },
    '.a63-Select-value': {
      seenIn: 'Full screen',
      why: 'never under 16px on a narrow screen, where a phone zooms into a smaller field; the 13px of macOS meets that floor at both steps',
    },
    [WIDGET]: { seenIn: 'Widgets', why: WIDGET_UNIT },
  },
}

/* A string, because this config is type-checked without the DOM library. */
const READ_AXES = `(fixed => {
  const px = value => parseFloat(value) || 0
  const frames = [...document.querySelectorAll('[data-covers] iframe')]
  const documents = [document, ...frames.map(frame => frame.contentDocument)]
  for (const doc of documents) {
    const still = doc.createElement('style')
    still.textContent = '*, *::before, *::after { transition: none !important; animation: none !important }'
    doc.head.append(still)
  }
  const setAxis = (attribute, value) => {
    for (const { documentElement: root } of documents) {
      if (attribute.startsWith('--')) root.style.setProperty(attribute, value)
      else root.setAttribute(attribute, value)
    }
  }
  const clearAxis = attribute => {
    for (const { documentElement: root } of documents) {
      root.style.removeProperty(attribute)
      if (!attribute.startsWith('--')) root.removeAttribute(attribute)
    }
  }

  /* Every element a row draws, with the pane's theme. */
  const drawn = []
  for (const pane of document.querySelectorAll('[role=group][data-a63-theme]'))
    for (const row of pane.querySelectorAll('[data-covers]')) {
      const name = row.parentElement.getAttribute('aria-label').replace(/ in .*/, '') + ' > ' + row.firstElementChild.textContent
      const roots = [row, ...[...row.querySelectorAll('iframe')].map(frame => frame.contentDocument.body)]
      for (const root of roots)
        for (const element of root.querySelectorAll('*'))
          if (element.checkVisibility()) drawn.push({ element, name, theme: pane.dataset.a63Theme })
    }

  const hasText = element => [...element.childNodes].some(node => node.nodeType === 3 && node.data.trim())
  const style = element => element.ownerDocument.defaultView.getComputedStyle(element)
  const CORNERS = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius']
  const SPACES = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'rowGap', 'columnGap']
  const PAINTS = ['color', 'backgroundColor', 'backgroundImage', 'borderTopColor', 'boxShadow', 'fill', 'stroke']

  const findings = new Map()
  const used = new Set()
  const read = {}
  const report = (axis, row, element, value, theme) => {
    const key = [axis, row, element, value].join()
    const found = findings.get(key) ?? { axis, element, row, themes: [], value }
    if (!found.themes.includes(theme)) found.themes.push(theme)
    findings.set(key, found)
  }

  /* Shape and rhythm: every element that has the property must move it. */
  const EACH = {
    // A pill or a circle (9999px, a percentage) is a shape, not a corner on the scale.
    radius: {
      attribute: 'data-a63-radius', values: ['default', 'none'],
      read: css => CORNERS.filter(name => px(css[name]) > 0 && px(css[name]) < 9999 && !css[name].includes('%')).map(name => [name, css[name]]),
    },
    // Code keeps the monospace face whatever the interface is set in.
    font: {
      attribute: 'data-a63-font', values: ['serif', 'pixel'],
      read: (css, element) => hasText(element) && !css.fontFamily.startsWith('"Geist Mono"') ? [['fontFamily', css.fontFamily]] : [],
    },
    'type-scale': {
      attribute: 'data-a63-type-scale', values: ['normal', 'large'],
      read: (css, element) => (hasText(element) ? [['fontSize', css.fontSize]] : []),
    },
    // From the item step up. Below it a value is the tray of a control or the bevel of a theme.
    density: {
      attribute: 'data-a63-density', values: ['comfortable', 'compact'],
      read: css => SPACES.filter(name => px(css[name]) >= 8).map(name => [name, css[name]]),
    },
  }
  /* A colour of the blue brand ramp, however it is written, moves with the brand. */
  const swatch = document.createElement('i')
  document.body.append(swatch)
  const resolve = color => {
    swatch.style.color = ''
    swatch.style.color = color
    return getComputedStyle(swatch).color
  }
  setAxis('data-a63-brand', 'blue')
  const ramp = new Set([300, 400, 500, 600, 700, 800].map(step => resolve('var(--a63-brand-' + step + ')')))
  EACH.brand = {
    attribute: 'data-a63-brand', values: ['blue', 'rose'],
    read: css => ['color', 'backgroundColor', 'fill', 'stroke'].filter(name => ramp.has(css[name])).map(name => [name, css[name]]),
  }
  for (const [axis, { attribute, values: [from, to], read: reads }] of Object.entries(EACH)) {
    setAxis(attribute, from)
    const before = drawn.map(({ element }) => reads(style(element), element))
    setAxis(attribute, to)
    read[axis] = before.flat().length
    drawn.forEach(({ element, name, theme }, index) => {
      if (!before[index].length) return
      const css = style(element)
      const kept = before[index].filter(([property, value]) => css[property] === value)
      if (!kept.length) return
      const exception = Object.keys(fixed[axis] ?? {}).find(selector => element.matches(selector))
      if (exception) return used.add(axis + ': ' + exception)
      const label = element.localName + [...element.classList].slice(0, 6).map(one => '.' + one).join('')
      report(axis, name, label, kept.map(([property, value]) => property + ' ' + value).join(', '), theme)
    })
    clearAxis(attribute)
  }

  /*
   * Colour. Every row paints a surface, or text on one, so the tint and its hue move them all. In
   * Terminal the hue is the brand's own, because the screen has one ink. A row that shows a panel in
   * Modern shows one in every theme. A control is not a panel, whatever it is filled with, and
   * neither is a tooltip, which Aqua and Terminal draw as a solid label.
   */
  const ROW = {
    surface: { attribute: 'data-a63-surface', values: ['gray', 'sand'], also: ['--a63-surface-tint', '100%'], skip: 'terminal' },
    'surface-tint': { attribute: '--a63-surface-tint', values: ['0%', '100%'], also: ['data-a63-surface', 'sand'] },
    panel: { attribute: 'data-a63-panel', values: ['solid', 'translucent'], likeModern: true, except: 'button, input, .a63-media-lightbox-zoom-cursor, .a63-Tooltip-popup' },
  }
  const paint = element => {
    const css = style(element)
    return PAINTS.map(name => css[name]).join()
  }
  for (const [axis, { attribute, values: [from, to], also, except, likeModern, skip }] of Object.entries(ROW)) {
    if (also) setAxis(...also)
    setAxis(attribute, from)
    const before = drawn.map(({ element }) => paint(element))
    setAxis(attribute, to)
    const rows = new Map()
    drawn.forEach(({ element, name, theme }, index) => {
      const moved = rows.get(name) ?? {}
      moved[theme] ||= !(except && element.matches(except)) && paint(element) !== before[index]
      rows.set(name, moved)
    })
    read[axis] = rows.size
    for (const [name, moved] of rows)
      for (const theme of Object.keys(moved))
        if (!moved[theme] && theme !== skip && (!likeModern || moved.modern)) report(axis, name, 'the row', 'no colour moves', theme)
    clearAxis(attribute)
    if (also) clearAxis(also[0])
  }
  return { findings: [...findings.values()], read, used: [...used] }
})`

for (const { title } of SETS)
  test(`axes reach ${title}`, async ({ page }) => {
    // Every axis in every theme on one page: each theme added makes the longest sets slower.
    test.setTimeout(240_000)
    await openSet(page, title, MODES[0])
    const { findings, read, used } = await page.evaluate<Result>(
      `${READ_AXES}(${JSON.stringify(FIXED)})`
    )
    // Nothing read is nothing checked: a row that stopped drawing would pass in silence. A set can do
    // without the brand, which is an accent.
    const unread = Object.keys(read).filter(axis => axis !== 'brand' && !read[axis])
    expect(unread, 'axes with nothing to check').toEqual([])
    expect(
      findings.map(
        ({ axis, element, row, themes, value }) =>
          `${axis}: ${row}: ${element} keeps ${value} (${themes.join(', ')})`
      ),
      'values an axis should have moved: take them from a token'
    ).toEqual([])
    const expected = Object.entries(FIXED).flatMap(([axis, entries]) =>
      Object.entries(entries).flatMap(([selector, { seenIn }]) =>
        seenIn === title ? [`${axis}: ${selector}`] : []
      )
    )
    expect(
      expected.filter(one => !used.includes(one)),
      'exceptions that hide nothing: remove them'
    ).toEqual([])
  })
