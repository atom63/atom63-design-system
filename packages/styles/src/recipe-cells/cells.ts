// The web check of a recipe's golden cells (ADR 0010): every value in
// packages/design/generated/<name>.cells.json, which the reference interpreter
// (packages/design/lib/recipe.mjs) computes from the recipe without CSS, must be what Chromium
// computes from the generated stylesheet in the same look and state. Each component's
// `<name>.browser.test.ts` here draws its cells the way its web binding does and calls
// `checkCells`; a native renderer (Rune) checks itself against the same files. A difference means
// the interpreter, the recipe or the web binding disagree.
import { afterEach, expect, it } from 'vitest'
import { cdp, page, userEvent } from 'vitest/browser'

import { fromOklab, fromOklch, fromSrgb, toRgba } from '../../../design/lib/color.mjs'
import { cellIn } from '../../../design/lib/recipe.mjs'
import containers from '../../../design/policies/containers.json'
import viewports from '../../../design/policies/viewports.json'
import '../../../ui-react/src/styles/reset.css'
import '../../../ui-react/src/styles/recipes.css'
import { root } from '../test/apply-styles'
import { isLayered, layeredDrift, readLayered } from '../test/layered'

type Rgba = { r: number; g: number; b: number; a: number }

const num = (text: string, scale = 1) =>
  text === 'none' ? 0 : text.endsWith('%') ? (Number.parseFloat(text) / 100) * scale : Number(text)

/** A colour as Chromium serialises a computed value, or as the table stores it, in sRGB 0–1. */
function rgbaOf(text: string): Rgba {
  const m = /^(rgba?|oklch|oklab|color)\((.*)\)$/.exec(text.trim())
  if (!m) throw new Error(`not a colour: ${text}`)
  const [fn, body] = [m[1], m[2]]
  if (fn === 'rgb' || fn === 'rgba') {
    const parts = body.split(/[\s,/]+/).filter(Boolean)
    const [r, g, b] = parts.slice(0, 3).map(p => num(p, 255) / 255)
    return toRgba(fromSrgb(r, g, b, parts[3] === undefined ? 1 : num(parts[3])))
  }
  const [main, alphaText] = body.split('/').map(s => s.trim())
  const alpha = alphaText === undefined ? 1 : num(alphaText)
  const parts = main.split(/\s+/)
  if (fn === 'color') {
    if (parts[0] !== 'srgb') throw new Error(`colour space ${parts[0]}`)
    const [r, g, b] = parts.slice(1).map(p => num(p))
    return toRgba(fromSrgb(r, g, b, alpha))
  }
  if (fn === 'oklch') {
    const hue = parts[2] === 'none' ? null : num(parts[2])
    return toRgba(fromOklch(num(parts[0]), num(parts[1], 0.4), hue, alpha))
  }
  return toRgba(fromOklab(num(parts[0]), num(parts[1], 0.4), num(parts[2], 0.4), alpha))
}

const isColor = (text: string) => /^(rgba?|oklch|oklab|color)\(/.test(text)
/** A number's unit ('' for none), or undefined for a value that is not a number. */
const unitOf = (text: string) => {
  const m = /^-?[\d.]+(px|%|deg|ms)?$/.exec(text)
  return m ? (m[1] ?? '') : undefined
}

/** Why `actual` (Chromium) is not `expected` (the table), or null when they agree. */
function drift(expected: string, actual: string): string | null {
  if (isLayered(expected)) return layeredDrift(expected, actual, drift)
  if (isColor(expected)) {
    if (!isColor(actual)) return `not a colour: ${actual}`
    const [e, a] = [rgbaOf(expected), rgbaOf(actual)]
    if (Math.abs(e.a - a.a) > 0.005) return `alpha ${e.a} ≠ ${a.a}`
    if (e.a < 0.01) return null
    const off = (['r', 'g', 'b'] as const).find(k => Math.abs(e[k] - a[k]) > 1 / 255)
    return off ? `${off} ${Math.round(e[off] * 255)} ≠ ${Math.round(a[off] * 255)}` : null
  }
  const unit = unitOf(expected)
  if (unit === undefined) return expected === actual ? null : `${expected} ≠ ${actual}`
  const v = Number.parseFloat(expected)
  const want = unit === 'ms' ? v / 1000 : v
  // A ratio serialises as `w / h`.
  const ratio = /^([\d.]+) \/ ([\d.]+)$/.exec(actual)
  const got = ratio ? Number(ratio[1]) / Number(ratio[2]) : Number.parseFloat(actual)
  return Math.abs(want - got) <= 0.02 + Math.abs(want) * 1e-4 ? null : `${want} ≠ ${got}`
}

/** What Chromium computes for the slot `name` (custom property `prefix` + name) where `probe` reads it. */
function slotValue(
  probe: HTMLElement,
  prefix: string,
  name: string,
  expected: string
): string | null {
  probe.removeAttribute('style')
  const unit = unitOf(expected)
  if (isColor(expected)) {
    probe.style.color = `var(${prefix}${name})`
    return getComputedStyle(probe).color
  }
  if (unit === 'ms') {
    probe.style.transitionDuration = `var(${prefix}${name})`
    return getComputedStyle(probe).transitionDuration
  }
  if (unit === 'deg') {
    probe.style.rotate = `var(${prefix}${name})`
    return getComputedStyle(probe).rotate
  }
  if (isLayered(expected)) return readLayered(probe, `var(${prefix}${name})`, expected)
  if (unit === '%') {
    // A corner radius keeps a percentage as computed, where a margin resolves it to pixels.
    probe.style.borderTopLeftRadius = `var(${prefix}${name})`
    return getComputedStyle(probe).borderTopLeftRadius
  }
  if (unit === undefined) return null // A keyword slot has no single property to read it through.
  probe.style.marginLeft =
    unit === '' ? `calc(var(${prefix}${name}) * 1px)` : `var(${prefix}${name})`
  return getComputedStyle(probe).marginLeft
}

// Read the end state of every change, not a frame of its transition.
const still = document.createElement('style')
still.textContent =
  '*, *::before, *::after { transition-duration: 0s !important; animation-play-state: paused !important; }'
document.head.appendChild(still)

/** Spacings whose zero Chromium serialises as `normal`. */
const SPACINGS = new Set(['letter-spacing', 'word-spacing'])

/** Box sizes, whose getComputedStyle value is the laid-out size, after min and max clamp it. */
const BOX_SIZES = new Set(['width', 'height', 'inline-size', 'block-size'])

/**
 * A property's computed value; for a box size, or a size given as auto or a percentage, before
 * layout resolves it.
 */
function propertyValue(element: HTMLElement, name: string, expected: string): string {
  // A unitless line height computes to pixels; the typed value keeps the number.
  const unitless = name === 'line-height' && unitOf(expected) === ''
  if (BOX_SIZES.has(name) || unitless || expected === 'auto' || expected.endsWith('%'))
    return element.computedStyleMap().get(name)?.toString() ?? ''
  const value = getComputedStyle(element).getPropertyValue(name)
  // Chromium keeps one `none` for each background layer; layers that are all none paint nothing.
  if (/^none(, none)+$/.test(value)) return 'none'
  // Chromium serialises a zero letter or word spacing as `normal`.
  return SPACINGS.has(name) && value === 'normal' ? '0px' : value
}

/**
 * Forces pseudo-classes on `element` (or on each of several elements at once) through DevTools,
 * for a state no input can hold still (`:active` lasts only while the pointer is down, and only
 * one element has focus). Cleared when the next cell is drawn. The elements go in one call:
 * reading the DevTools tree again drops the states forced before.
 */
export async function force(element: HTMLElement | HTMLElement[], pseudoClasses: string[]) {
  const session = cdp()
  const elements = Array.isArray(element) ? element : [element]
  const marks = elements.map(el => {
    const mark = `f${Math.random().toString(36).slice(2)}`
    el.dataset.forced = mark
    return mark
  })
  await session.send('DOM.enable')
  await session.send('CSS.enable')
  // The test runs in a frame, which a plain querySelector from the top document cannot reach.
  const { root: top } = await session.send('DOM.getDocument', { depth: -1, pierce: true })
  type Node = { nodeId: number; attributes?: string[]; children?: Node[]; contentDocument?: Node }
  const find = (node: Node, mark: string): Node | undefined => {
    const attributes = node.attributes ?? []
    for (let i = 0; i < attributes.length; i += 2)
      if (attributes[i] === 'data-forced' && attributes[i + 1] === mark) return node
    for (const child of [
      ...(node.children ?? []),
      ...(node.contentDocument ? [node.contentDocument] : []),
    ]) {
      const found = find(child, mark)
      if (found) return found
    }
    return undefined
  }
  for (const mark of marks) {
    const target = find(top as Node, mark)
    if (!target) throw new Error('the element to force is not in the DevTools tree')
    await session.send('CSS.forcePseudoState', {
      nodeId: target.nodeId,
      forcedPseudoClasses: pseudoClasses,
    })
  }
}

export const host = document.createElement('div')
host.style.padding = '8px'
document.body.appendChild(host)

/**
 * One cell as the web binding draws it: each part's element, and a probe inside it to read slots;
 * a part that is a pseudo-element (Steps' connector) as its element and pseudo-element.
 */
export type Drawn = {
  elements: Record<string, HTMLElement>
  probes: Record<string, HTMLElement>
  pseudos?: Record<string, { element: HTMLElement; pseudo: string }>
}

/** The parts of a binding that print their slots under a prefix of their own. */
export type SlotBinding = {
  slotPrefix: string
  parts: Record<string, string | { slotPrefix?: string }>
}

/** The custom-property prefix of `part`'s slots. */
function prefixOf(binding: string | SlotBinding, part: string): string {
  if (typeof binding === 'string') return binding
  const entry = binding.parts[part]
  return (typeof entry === 'object' && entry.slotPrefix) || binding.slotPrefix
}

export type CellTable = {
  looks: string[]
  base: string
  cells: Record<string, unknown>
}

afterEach(async () => {
  await userEvent.unhover(document.body)
  const el = root()
  for (const attr of ['data-a63-theme', 'data-a63-brand', 'data-a63-mode']) el.removeAttribute(attr)
  el.classList.remove('light', 'dark')
})

/** The test frame's size for the base cells: Vitest's default, a phone's, below every viewport step. */
const PHONE = { width: 414, height: 896 }
let wide = false

/**
 * Sizes the test frame for a cell: a cell whose id ends `@<step>` (a recipe rule names that
 * viewport step) at the step's width, every other cell at a phone's.
 */
async function atViewport(id: string) {
  const step = /@([a-z0-9]+)$/.exec(id)?.[1]
  if (step === undefined) {
    if (wide) await page.viewport(PHONE.width, PHONE.height)
    wide = false
    return
  }
  const min = viewports.steps.find(entry => entry.id === step)?.min
  if (min === undefined) throw new Error(`${id}: no viewport step ${step}`)
  const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
  await page.viewport(Math.ceil(Number.parseFloat(min) * rem), PHONE.height)
  wide = true
}

afterEach(async () => {
  if (wide) await page.viewport(PHONE.width, PHONE.height)
  wide = false
  inContainer()
})

/**
 * Makes the body a query container for a cell: a cell whose id ends `@cq-<step>` (a recipe rule
 * names that container step) sits in a container exactly that wide; every other cell in none,
 * where no container query matches.
 */
function inContainer(id = '') {
  const step = /@cq-([a-z0-9]+)$/.exec(id)?.[1]
  const body = document.body.style
  if (step === undefined) {
    body.removeProperty('container-type')
    body.removeProperty('inline-size')
    return
  }
  const min = containers.steps.find(entry => entry.id === step)?.min
  if (min === undefined) throw new Error(`${id}: no container step ${step}`)
  body.setProperty('container-type', 'inline-size')
  body.setProperty('inline-size', min)
}

/**
 * One test per look: draw every cell of `table` with `draw` (which reads the cell id: the axis
 * values in the recipe's order, then the states) and compare each value Chromium computes with
 * the table. `slotPrefix` is the binding's custom-property prefix of the slots, or the binding
 * itself where a part sets another component's slots under that part's own `slotPrefix`
 * (ScrollableList's chevron chip sets the Button's).
 */
export function checkCells(
  table: CellTable,
  slotPrefix: string | SlotBinding,
  draw: (id: string) => Promise<Drawn>,
  { atLeast }: { atLeast: number }
) {
  for (const look of table.looks) {
    it(look, async () => {
      const [theme, brand, mode] = look.split('/')
      const el = root()
      if (theme !== 'default') el.setAttribute('data-a63-theme', theme)
      el.setAttribute('data-a63-brand', brand)
      el.setAttribute('data-a63-mode', mode)
      el.classList.add(mode)
      const problems: string[] = []
      let checked = 0
      for (const id of Object.keys(table.cells)) {
        await atViewport(id)
        inContainer(id)
        const { elements, probes, pseudos = {} } = await draw(id)
        const cell = cellIn(table, id, look) as Record<string, Record<string, string>>
        for (const [part, fields] of Object.entries(cell)) {
          const element = elements[part]
          const probe = probes[part]
          for (const [key, expected] of Object.entries(fields)) {
            const [kind, name] = key.split(/:(.*)/s)
            const pseudo = pseudos[part]
            const actual =
              kind === 'slot'
                ? slotValue(probe, prefixOf(slotPrefix, part), name, expected)
                : pseudo
                  ? getComputedStyle(pseudo.element, pseudo.pseudo).getPropertyValue(name)
                  : propertyValue(element, name, expected)
            if (actual === null) continue
            checked++
            // currentColor names the element's own text colour, which a property computes to.
            const want =
              kind !== 'slot' && expected === 'currentColor'
                ? getComputedStyle(element).color
                : expected
            const why = drift(want, actual)
            if (why) problems.push(`${id} ${part} ${key}: ${expected} vs ${actual} (${why})`)
          }
        }
        await userEvent.unhover(document.body)
      }
      expect(problems).toEqual([])
      expect(checked).toBeGreaterThan(atLeast)
    })
  }
}
