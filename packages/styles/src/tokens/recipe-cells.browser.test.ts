// The web check of the golden recipe cells (ADR 0010, Phase 3): every value in
// packages/design/generated/button.cells.json, which the reference interpreter
// (packages/design/lib/recipe.mjs) computes from the Button recipe without CSS, must be what
// Chromium computes from the generated button.css in the same look and state. A native renderer
// (Rune) checks itself against the same file; a difference here means the interpreter, the recipe
// or the web binding disagree.
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'

import table from '../../../design/generated/button.cells.json'
import { fromOklab, fromOklch, fromSrgb, toRgba } from '../../../design/lib/color.mjs'
import { cellIn } from '../../../design/lib/recipe.mjs'
import '../../../ui-react/src/styles/reset.css'
import '../../../ui-react/src/styles/recipes.css'
import { root } from '../test/apply-styles'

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

/** What Chromium computes for the slot `name` where `probe` reads it and the table expects `expected`. */
function slotValue(probe: HTMLElement, name: string, expected: string): string | null {
  probe.removeAttribute('style')
  const unit = unitOf(expected)
  if (isColor(expected)) {
    probe.style.color = `var(--button-${name})`
    return getComputedStyle(probe).color
  }
  if (unit === 'ms') {
    probe.style.transitionDuration = `var(--button-${name})`
    return getComputedStyle(probe).transitionDuration
  }
  if (unit === 'deg') {
    probe.style.rotate = `var(--button-${name})`
    return getComputedStyle(probe).rotate
  }
  if (unit === undefined) return null // A keyword slot has no single property to read it through.
  probe.style.marginLeft =
    unit === '' ? `calc(var(--button-${name}) * 1px)` : `var(--button-${name})`
  return getComputedStyle(probe).marginLeft
}

// Read the end state of every change, not a frame of its transition.
const still = document.createElement('style')
still.textContent =
  '*, *::before, *::after { transition-duration: 0s !important; animation-play-state: paused !important; }'
document.head.appendChild(still)

/** A property's computed value; for a size given as auto or a percentage, before layout resolves it. */
function propertyValue(element: HTMLElement, name: string, expected: string): string {
  if (expected === 'auto' || expected.endsWith('%'))
    return element.computedStyleMap().get(name)?.toString() ?? ''
  return getComputedStyle(element).getPropertyValue(name)
}

const host = document.createElement('div')
host.style.padding = '8px'
document.body.appendChild(host)

/** The Button as the web binding draws a cell; hover and focus are real pointer and keyboard input. */
async function draw(id: string) {
  const [variant, size, shape, tone, stateText] = id.split('/')
  const states = stateText.split('+')
  const button = document.createElement('button')
  button.className = 'a63-Button'
  button.type = 'button'
  Object.assign(button.dataset, { slot: 'button', variant, size, shape, tone })
  if (states.includes('pressed')) button.dataset.pressed = ''
  if (states.includes('disabled')) button.dataset.disabled = ''
  if (states.includes('disabled') && !states.includes('loading')) button.disabled = true
  if (states.includes('loading')) {
    button.dataset.loading = ''
    button.setAttribute('aria-busy', 'true')
    button.setAttribute('aria-disabled', 'true')
  }
  if (states.includes('expanded')) button.setAttribute('aria-expanded', 'true')
  const label = document.createElement('span')
  label.className = 'a63-Button-label'
  label.dataset.slot = 'button-label'
  label.textContent = size.startsWith('icon') ? '' : 'Continue'
  button.append(label)
  const probes = { root: document.createElement('i'), label: document.createElement('i') }
  button.append(probes.root)
  label.append(probes.label)
  host.replaceChildren(button)
  if (states.includes('hover')) await userEvent.hover(button)
  if (states.includes('focus-visible')) {
    button.tabIndex = 0
    ;(document.activeElement as HTMLElement | null)?.blur()
    await userEvent.keyboard('{Tab}')
  }
  return { elements: { root: button, label }, probes }
}

afterEach(async () => {
  await userEvent.unhover(document.body)
  const el = root()
  for (const attr of ['data-a63-theme', 'data-a63-brand', 'data-a63-mode']) el.removeAttribute(attr)
  el.classList.remove('light', 'dark')
})

describe('Button golden cells match Chromium', () => {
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
        const { elements, probes } = await draw(id)
        const cell = cellIn(table, id, look) as Record<string, Record<string, string>>
        for (const [part, fields] of Object.entries(cell)) {
          const element = elements[part as keyof typeof elements]
          const probe = probes[part as keyof typeof probes]
          for (const [key, expected] of Object.entries(fields)) {
            const [kind, name] = key.split(/:(.*)/s)
            const actual =
              kind === 'slot'
                ? slotValue(probe, name, expected)
                : propertyValue(element, name, expected)
            if (actual === null) continue
            checked++
            const why = drift(expected, actual)
            if (why) problems.push(`${id} ${part} ${key}: ${expected} vs ${actual} (${why})`)
          }
        }
        await userEvent.unhover(document.body)
      }
      expect(problems).toEqual([])
      expect(checked).toBeGreaterThan(1000)
    })
  }
})
