import { expect, type Page } from '@playwright/test'
import { openSet } from './theme-review'

/*
 * The corners the review page draws, measured. Two different tokens can both be valid and still
 * draw one role with two corners, or a part rounder than the box around it, and a stylesheet shows
 * neither: it depends on the theme and on the radius a person chose.
 */

/** The parts that play one role, which take one corner in a theme. */
const ROLES = {
  dialog: ['dialog-popup', 'alert-dialog-popup', 'command-dialog-popup'],
  menu: ['context-menu-content', 'combobox-surface', 'dropdown-menu-content', 'select-surface'],
}

/*
 * A part drawn close inside a corner of the box around it is no rounder than that corner. A pill
 * or a circle is a shape of its own, and a square corner rounds nothing off, so a box without a
 * radius holds anything. Read in the page, because this config is type-checked without the DOM.
 */
const MEASURE = `(roles => {
  const NEAR = 24
  const TOLERANCE = 0.6
  const CORNERS = [['top', 'left'], ['top', 'right'], ['bottom', 'right'], ['bottom', 'left']]
  const known = new Map()
  const isClear = color => color === 'transparent' || /[,/]\\s*0(\\.0+)?%?\\)$/.test(color)
  const read = element => {
    if (known.has(element)) return known.get(element)
    const style = element.ownerDocument.defaultView.getComputedStyle(element)
    const box = element.getBoundingClientRect()
    const width = element.offsetWidth || box.width
    const height = element.offsetHeight || box.height
    const short = Math.min(width, height)
    const radii = CORNERS.map(([y, x]) => {
      const value = style.getPropertyValue('border-' + y + '-' + x + '-radius').split(' ')[0]
      return (Number.parseFloat(value) || 0) * (value.endsWith('%') ? short / 100 : 1)
    })
    const hasEdge = ['top', 'right', 'bottom', 'left'].some(side =>
      Number.parseFloat(style.getPropertyValue('border-' + side + '-width')) > 0 &&
      style.getPropertyValue('border-' + side + '-style') !== 'none' &&
      !isClear(style.getPropertyValue('border-' + side + '-color')))
    const measured = {
      box,
      draws: hasEdge || !isClear(style.backgroundColor) || style.backgroundImage !== 'none' ||
        style.boxShadow !== 'none',
      isPill: Math.max(...radii) >= short / 2 - TOLERANCE,
      radii,
      scale: box.width / (width || 1) || 1,
    }
    known.set(element, measured)
    return measured
  }
  const nameOf = element => element.dataset.slot ||
    [...element.classList].find(name => /^(a63|mdx)-/.test(name)) || element.localName
  const rounder = new Set()
  const corners = {}
  for (const row of document.querySelectorAll('[data-covers]')) {
    const theme = row.closest('[data-a63-theme]').dataset.a63Theme
    const frames = [...row.querySelectorAll('iframe')].flatMap(frame => frame.contentDocument?.body ?? [])
    for (const root of [row, ...frames]) {
      for (const part of root.querySelectorAll('*')) {
        if (part.closest('svg') || !part.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue
        const inner = read(part)
        if (!inner.draws || inner.box.width < 6 || inner.box.height < 6) continue
        for (const [role, slots] of Object.entries(roles)) {
          // One that fills the screen is square on purpose.
          if (!slots.includes(part.dataset.slot) || inner.box.width >= part.ownerDocument.defaultView.innerWidth - 1) continue
          const drawn = ((corners[theme] ??= {})[role] ??= {})
          drawn[nameOf(part)] = Math.round(inner.radii[0] * 10) / 10
        }
        if (inner.isPill) continue
        let around = part.parentElement
        while (around && around !== root && !read(around).draws) around = around.parentElement
        if (!around || around === root) continue
        const outer = read(around)
        CORNERS.forEach(([y, x], index) => {
          const across = (x === 'left' ? inner.box.left - outer.box.left : outer.box.right - inner.box.right) / outer.scale
          const down = (y === 'top' ? inner.box.top - outer.box.top : outer.box.bottom - inner.box.bottom) / outer.scale
          const isNear = Math.min(across, down) > -TOLERANCE && Math.max(across, down) <= NEAR
          if (isNear && outer.radii[index] >= 1 && inner.radii[index] > outer.radii[index] + TOLERANCE) {
            rounder.add(theme + ': ' + nameOf(part) + ' ' + inner.radii[index].toFixed(1) + 'px in ' +
              nameOf(around) + ' ' + outer.radii[index].toFixed(1) + 'px')
          }
        })
      }
    }
  }
  return { corners, rounder: [...rounder].sort() }
})(${JSON.stringify(ROLES)})`

/** The corner each part of a role draws, by theme and role. */
type Corners = Record<string, Record<string, Record<string, number>>>

const measure = (page: Page) => page.evaluate<{ corners: Corners; rounder: string[] }>(MEASURE)

/** No part on the open set is rounder than the box around it. */
export async function expectNestedCorners(page: Page) {
  const { rounder } = await measure(page)
  expect.soft(rounder, 'parts rounder than the box around them').toEqual([])
}

/** In each theme, the parts of a role draw one corner, on all of `sets`. */
export async function expectCornersByRole(page: Page, sets: string[]) {
  const drawn = new Map<string, Record<string, number>>()
  for (const set of sets) {
    await openSet(page, set, 'Light')
    for (const [theme, roles] of Object.entries((await measure(page)).corners))
      for (const [role, parts] of Object.entries(roles))
        drawn.set(`${theme} ${role}`, { ...drawn.get(`${theme} ${role}`), ...parts })
  }
  for (const [role, parts] of drawn) {
    const [first] = Object.values(parts)
    expect
      .soft(parts, `one corner for each ${role}`)
      .toEqual(Object.fromEntries(Object.keys(parts).map(part => [part, first])))
  }
  // A part that is renamed or leaves the page would drop out of the check without a word.
  const names = new Set([...drawn.values()].flatMap(parts => Object.keys(parts)))
  expect([...names].sort()).toEqual(Object.values(ROLES).flat().sort())
}
