/** @vitest-environment node */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { CSSProperties } from 'react'
import { chromium, type Browser } from 'playwright'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { WidgetSize } from '../types'
import {
  WIDGET_BODY_GAP,
  WIDGET_BODY_INSET,
  type WidgetInsetMode,
  widgetInsetClass,
} from './widget-inset'
import {
  WIDGET_TYPE_RAMP,
  WIDGET_TYPE_ROLE_FLOOR,
  type WidgetTypeRampRole,
  widgetClampReliefClass,
  widgetTypeClass,
  widgetTypeDesignPx,
} from './widget-type'
import { wu, wuClamp } from './widget-unit-style'
import { WIDGET_TYPE_FLOOR } from './widget-units'

/**
 * Every class must compute to what the ramps say. This writes each ramp entry
 * and each unit utility out as plain declarations, renders them beside the
 * class in Chromium and compares the computed values, at the canonical unit, at
 * a small unit that brings the type floors into play, and with no unit at all
 * (the 1px fallback).
 */

const here = path.dirname(fileURLToPath(import.meta.url))
const unitsCss = readFileSync(path.join(here, 'widget-units.css'), 'utf8')
// The default font's weights, which the classes and the ramps both read.
const fontCss = readFileSync(path.join(here, '../../../../styles/src/tokens/font.css'), 'utf8')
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

interface UtilityCase {
  utility: string
  value: number
  modifier?: number
  /** The declaration the utility stands for, in this left-to-right page. */
  declares: string
}

/** Every utility of the Tailwind entry, with the declaration it stands for. */
const UTILITY_CASES: UtilityCase[] = [
  { utility: 'p-wu', value: 12, declares: `padding: ${wu(12)}` },
  { utility: 'px-wu', value: 16, declares: `padding-inline: ${wu(16)}` },
  { utility: 'py-wu', value: 14, declares: `padding-block: ${wu(14)}` },
  { utility: 'ps-wu', value: 9, declares: `padding-inline-start: ${wu(9)}` },
  { utility: 'pe-wu', value: 7, declares: `padding-inline-end: ${wu(7)}` },
  { utility: 'pt-wu', value: 40, declares: `padding-top: ${wu(40)}` },
  { utility: 'pb-wu', value: 20, declares: `padding-bottom: ${wu(20)}` },
  { utility: 'gap-wu', value: 6, declares: `gap: ${wu(6)}` },
  { utility: 'gap-x-wu', value: 10, declares: `column-gap: ${wu(10)}` },
  { utility: 'gap-y-wu', value: 11, declares: `row-gap: ${wu(11)}` },
  { utility: 'm-wu', value: 2, declares: `margin: ${wu(2)}` },
  { utility: 'mx-wu', value: 8, declares: `margin-inline: ${wu(8)}` },
  { utility: 'my-wu', value: 8, declares: `margin-block: ${wu(8)}` },
  { utility: 'ms-wu', value: 3, declares: `margin-left: ${wu(3)}` },
  { utility: 'me-wu', value: 3, declares: `margin-right: ${wu(3)}` },
  { utility: 'mt-wu', value: 12, declares: `margin-top: ${wu(12)}` },
  { utility: 'mb-wu', value: 4, declares: `margin-bottom: ${wu(4)}` },
  { utility: 'h-wu', value: 40, declares: `height: ${wu(40)}` },
  { utility: 'w-wu', value: 80, declares: `width: ${wu(80)}` },
  { utility: 'text-wu', value: 20, declares: `font-size: ${wu(20)}` },
  { utility: 'rounded-wu', value: 8, declares: `border-radius: ${wu(8)}` },
  { utility: 'size-wu', value: 14, declares: `width: ${wu(14)}; height: ${wu(14)}` },
  {
    utility: 'text-wu',
    value: 14,
    modifier: 12,
    declares: `font-size: ${wuClamp(14, 12)}`,
  },
]

/** What a ramp role declares at a footprint: its design px over its floor, and its own voice. */
function rampStyle(role: WidgetTypeRampRole, size: WidgetSize): CSSProperties {
  const recipe: {
    weight: number
    weightVar?: string
    floorPx?: number
    leading?: number
    trackingEm?: number
    transform?: 'uppercase'
  } = WIDGET_TYPE_RAMP[role]
  const floorPx = recipe.floorPx ?? WIDGET_TYPE_FLOOR[WIDGET_TYPE_ROLE_FLOOR[role]]
  const designPx = widgetTypeDesignPx(role, size)
  return {
    fontSize: floorPx > 0 ? wuClamp(designPx, floorPx) : wu(designPx),
    fontWeight: recipe.weightVar ? `var(${recipe.weightVar}, ${recipe.weight})` : recipe.weight,
    ...(recipe.leading == null ? {} : { lineHeight: recipe.leading }),
    ...(recipe.trackingEm == null ? {} : { letterSpacing: `${recipe.trackingEm}em` }),
    ...(recipe.transform == null ? {} : { textTransform: recipe.transform }),
  }
}

/** What an inset declares: the footprint's padding, on top only for a face, and the stack gap. */
function rampInset(size: WidgetSize, mode: WidgetInsetMode, gap: boolean): CSSProperties {
  const inset = wu(WIDGET_BODY_INSET[size])
  return {
    paddingInline: inset,
    paddingBottom: inset,
    ...(mode === 'face' ? { paddingTop: inset } : {}),
    ...(gap ? { gap: wu(WIDGET_BODY_GAP[size]) } : {}),
  }
}

interface Probe {
  id: string
  declares: string
  className?: string
  utility?: string
}

const probes: Probe[] = [
  ...ROLES.flatMap(role =>
    SIZES.map(size => ({
      id: `type ${role} ${size}`,
      declares: toCss(rampStyle(role, size)),
      className: widgetTypeClass(role, size),
    }))
  ),
  ...SIZES.flatMap(size =>
    MODES.flatMap(mode =>
      [true, false].map(gap => ({
        id: `inset ${size} ${mode} gap:${gap}`,
        declares: toCss(rampInset(size, mode, gap)),
        className: widgetInsetClass(size, mode, { gap }),
      }))
    )
  ),
  // The font's declared descent, and the deeper ink of an emoji.
  ...(
    [
      ['text', '0.24em'],
      ['emoji', '0.55em'],
    ] as const
  ).map(([content, relief]) => ({
    id: `clamp relief ${content}`,
    declares: `padding-bottom: ${relief}; margin-bottom: -${relief}`,
    className: widgetClampReliefClass(content),
  })),
  ...UTILITY_CASES.map(({ declares, modifier, utility, value }) => ({
    id: `${utility}-${value}${modifier == null ? '' : `/${modifier}`}`,
    declares,
    utility: expandUtility(utility, value, modifier),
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
      ({ className, declares, id, utility }, index) => `
    <div class="cell" data-id="${id}">
      <div data-side="declared" style="${declares}">Ag</div>
      <div data-side="class" ${className ? `class="${className}"` : ''} ${utility ? `data-utility="${index}"` : ''}>Ag</div>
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

  it('covers every utility of the Tailwind entry', () => {
    const covered = new Set(UTILITY_CASES.map(({ utility }) => utility))
    expect([...covered].sort()).toEqual([...utilities.keys()].sort())
  })

  for (const [name, unit] of Object.entries(UNITS)) {
    it(`compute what the ramps declare (${name} unit)`, async () => {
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
          return { id: cell.dataset.id, declared: read('declared'), drawn: read('class') }
        })
      }, PROPERTIES)
      await page.close()

      expect(rows).toHaveLength(probes.length)
      for (const row of rows) {
        expect(row.drawn, row.id).toEqual(row.declared)
      }
    })
  }
})
