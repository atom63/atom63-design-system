/** @vitest-environment node */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { CSSProperties } from 'react'
import { chromium, type Browser } from 'playwright'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { WidgetSize } from '../types'
import { insetStyle, type WidgetInsetMode, widgetInsetClass } from './widget-inset'
import {
  typeStyle,
  WIDGET_TYPE_RAMP,
  type WidgetTypeRampRole,
  widgetClampRelief,
  widgetClampReliefClass,
  widgetTypeClass,
} from './widget-type'
import { wuStyle } from './widget-unit-style'

/**
 * The class API (#543) replaces the style helpers one to one, so every class
 * must compute to what its helper's inline style computed. This renders each
 * pair in Chromium and compares the computed values, at the canonical unit, at
 * a small unit that brings the type floors into play, and with no unit at all
 * (the 1px fallback).
 */

const here = path.dirname(fileURLToPath(import.meta.url))
const unitsCss = readFileSync(path.join(here, 'widget-units.css'), 'utf8')
// The default font's weights, which the classes and the helpers both read.
const fontCss = readFileSync(path.join(here, '../../../styles/src/tokens/font.css'), 'utf8')
const tailwindCss = readFileSync(path.join(here, '../tailwind.css'), 'utf8')

const ROLES = Object.keys(WIDGET_TYPE_RAMP) as WidgetTypeRampRole[]
const SIZES: WidgetSize[] = ['small', 'medium', 'large']
const MODES: WidgetInsetMode[] = ['face', 'body']

const UNITS = {
  canonical: 'calc(188px / 256)',
  small: '0.3px',
  none: null,
} as const

function toCss(style: CSSProperties): string {
  return Object.entries(style)
    .map(([key, value]) => `${key.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}: ${value}`)
    .join('; ')
}

/** `@utility name-* { … }` blocks of the Tailwind entry, by name. */
const utilities = new Map(
  [
    ...tailwindCss.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/@utility ([\w-]+)-\* \{([^}]*)\}/g),
  ].map(([, name = '', body = '']) => [name, body.trim()])
)

/** What Tailwind emits for `name-value` or `name-value/modifier`. */
function expandUtility(name: string, value: number, modifier?: number): string {
  const body = utilities.get(name)
  if (!body) throw new Error(`no @utility ${name}-*`)
  return body
    .split(';')
    .map(declaration => declaration.trim())
    .filter(declaration => declaration && (modifier != null || !declaration.includes('--modifier')))
    .map(declaration =>
      declaration
        .replaceAll('--value(number)', String(value))
        .replaceAll('--modifier(number)', String(modifier))
    )
    .join('; ')
}

/** Each `wuStyle` helper and the utility that replaces it. */
const WU_PAIRS: Array<{ helper: CSSProperties; utility: string; label: string }> = [
  { label: 'p', helper: wuStyle.p(12), utility: expandUtility('p-wu', 12) },
  { label: 'px', helper: wuStyle.px(16), utility: expandUtility('px-wu', 16) },
  { label: 'py', helper: wuStyle.py(14), utility: expandUtility('py-wu', 14) },
  { label: 'pt', helper: wuStyle.pt(40), utility: expandUtility('pt-wu', 40) },
  { label: 'pb', helper: wuStyle.pb(20), utility: expandUtility('pb-wu', 20) },
  { label: 'gap', helper: wuStyle.gap(6), utility: expandUtility('gap-wu', 6) },
  { label: 'gapX', helper: wuStyle.gapX(10), utility: expandUtility('gap-x-wu', 10) },
  { label: 'gapY', helper: wuStyle.gapY(11), utility: expandUtility('gap-y-wu', 11) },
  { label: 'm', helper: wuStyle.m(2), utility: expandUtility('m-wu', 2) },
  { label: 'mt', helper: wuStyle.mt(12), utility: expandUtility('mt-wu', 12) },
  { label: 'mb', helper: wuStyle.mb(4), utility: expandUtility('mb-wu', 4) },
  { label: 'ml', helper: wuStyle.ml(3), utility: expandUtility('ms-wu', 3) },
  { label: 'mr', helper: wuStyle.mr(3), utility: expandUtility('me-wu', 3) },
  { label: 'mx', helper: wuStyle.mx(8), utility: expandUtility('mx-wu', 8) },
  { label: 'my', helper: wuStyle.my(8), utility: expandUtility('my-wu', 8) },
  { label: 'size', helper: wuStyle.size(14), utility: expandUtility('size-wu', 14) },
  { label: 'h', helper: wuStyle.h(40), utility: expandUtility('h-wu', 40) },
  { label: 'w', helper: wuStyle.w(80), utility: expandUtility('w-wu', 80) },
  { label: 'text', helper: wuStyle.text(20), utility: expandUtility('text-wu', 20) },
  {
    label: 'textMin',
    helper: wuStyle.textMin(14, 12),
    utility: expandUtility('text-wu', 14, 12),
  },
  { label: 'rounded', helper: wuStyle.rounded(8), utility: expandUtility('rounded-wu', 8) },
]

interface Probe {
  id: string
  old: string
  className?: string
  utility?: string
}

const probes: Probe[] = [
  ...ROLES.flatMap(role =>
    SIZES.map(size => ({
      id: `type ${role} ${size}`,
      old: toCss(typeStyle(role, size)),
      className: widgetTypeClass(role, size),
    }))
  ),
  ...SIZES.flatMap(size =>
    MODES.flatMap(mode =>
      [true, false].map(gap => ({
        id: `inset ${size} ${mode} gap:${gap}`,
        old: toCss(insetStyle(size, mode, { gap })),
        className: widgetInsetClass(size, mode, { gap }),
      }))
    )
  ),
  ...(['text', 'emoji'] as const).map(content => ({
    id: `clamp relief ${content}`,
    old: toCss(widgetClampRelief(content)),
    className: widgetClampReliefClass(content),
  })),
  ...WU_PAIRS.map(({ helper, label, utility }) => ({
    id: `wuStyle.${label}`,
    old: toCss(helper),
    utility,
  })),
]

const PROPERTIES = [
  'font-size',
  'font-weight',
  'line-height',
  'letter-spacing',
  'text-transform',
  'padding-top',
  'padding-right',
  'padding-bottom',
  'padding-left',
  'margin-top',
  'margin-right',
  'margin-bottom',
  'margin-left',
  'row-gap',
  'column-gap',
  'width',
  'height',
  'border-top-left-radius',
] as const

function documentHtml(unit: string | null): string {
  const cells = probes
    .map(
      ({ className, id, old, utility }, index) => `
    <div class="cell" data-id="${id}">
      <div data-side="old" style="${old}">Ag</div>
      <div data-side="new" ${className ? `class="${className}"` : ''} ${utility ? `data-utility="${index}"` : ''}>Ag</div>
    </div>`
    )
    .join('')
  const utilityRules = probes
    .map(({ utility }, index) => (utility ? `[data-utility="${index}"] { ${utility} }` : ''))
    .join('\n')
  return `<!doctype html>
<html>
  <head>
    <style>
      body { font-family: sans-serif; font-size: 15px; line-height: 23px; }
      .cell { display: flex; }
      .cell > div { display: flex; }
      ${unit ? `:root { --widget-u: ${unit}; }` : ''}
    </style>
    <style>${fontCss}</style>
    <style>${unitsCss}</style>
    <style>${utilityRules}</style>
  </head>
  <body>${cells}</body>
</html>`
}

describe('widget unit classes', () => {
  let browser: Browser

  beforeAll(async () => {
    const launch = { headless: true } as const
    try {
      browser = await chromium.launch(launch)
    } catch {
      browser = await chromium.launch({ ...launch, channel: 'chrome' })
    }
  }, 30_000)

  afterAll(async () => {
    await browser?.close()
  })

  it('has a utility for every wuStyle helper', () => {
    expect(WU_PAIRS.map(pair => pair.label).sort()).toEqual(Object.keys(wuStyle).sort())
  })

  for (const [name, unit] of Object.entries(UNITS)) {
    it(`compute what the style helpers computed (${name} unit)`, async () => {
      const page = await browser.newPage()
      await page.setContent(documentHtml(unit), { waitUntil: 'domcontentloaded' })
      const rows = await page.evaluate(properties => {
        return [...document.querySelectorAll<HTMLElement>('.cell')].map(cell => {
          const read = (side: string) => {
            const element = cell.querySelector<HTMLElement>(`[data-side="${side}"]`)
            if (!element) return {}
            const style = getComputedStyle(element)
            return Object.fromEntries(
              properties.map(property => [property, style.getPropertyValue(property)])
            )
          }
          return { id: cell.dataset.id, old: read('old'), next: read('new') }
        })
      }, PROPERTIES)
      await page.close()

      expect(rows).toHaveLength(probes.length)
      for (const row of rows) {
        expect(row.next, row.id).toEqual(row.old)
      }
    })
  }
})
