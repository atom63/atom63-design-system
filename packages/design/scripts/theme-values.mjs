/**
 * Every public token resolved per theme, for a renderer that cannot read the stylesheet: a
 * native app (Sift, SwiftUI) or a GPU renderer copies its values from here instead of computing
 * them in a browser (#763). One file per theme, written to `@atom63/styles/themes/<theme>.json`.
 *
 * Values come from the same cascade and evaluator as `derivations.json` (./derivation-values.mjs),
 * so `derivations.browser.test.ts` already holds the evaluator to what Chromium computes. A
 * colour is written as sRGB hex (clipped to the gamut, `#rrggbbaa` when translucent; `srgbClipped`
 * marks a colour the clip changed), as Display P3 and as the exact oklch it evaluates to; every other value as the CSS text the stylesheet computes.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { inSrgb, toDisplayP3, toRgba } from '../lib/color.mjs'
import { format, Unevaluable } from '../lib/evaluate.mjs'
import { lookWinners, tokenResolver } from './derivation-values.mjs'

const stylesRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../styles')

/** Where the theme files go, relative to the repository root. */
export const themeValuesDir = 'packages/styles/generated/themes'

/** The brand a look takes when a product sets none (brand-ramp.resolver.json's default). */
function defaultBrand() {
  const ramp = JSON.parse(
    readFileSync(path.join(stylesRoot, 'src/tokens/brand-ramp.resolver.json'), 'utf8')
  )
  return ramp.modifiers.brand.default
}

/** Why each CSS-native token has no DTCG value (native-values.json), by name. */
function nativeReasons() {
  return JSON.parse(readFileSync(path.join(stylesRoot, 'src/tokens/native-values.json'), 'utf8'))
    .values
}

/** The public tier in order: `[name, group id]`. */
function publicTokens() {
  const tier = JSON.parse(
    readFileSync(path.join(stylesRoot, 'src/tokens/public-tier.json'), 'utf8')
  )
  return tier.groups.flatMap(group => Object.keys(group.tokens).map(name => [name, group.id]))
}

const hexByte = v =>
  Math.round(v * 255)
    .toString(16)
    .padStart(2, '0')

/** A colour as `#rrggbb`, or `#rrggbbaa` when it is translucent. */
export function hex(color) {
  const { r, g, b, a } = toRgba(color)
  return `#${hexByte(r)}${hexByte(g)}${hexByte(b)}${a < 1 ? hexByte(a) : ''}`
}

const p3Channel = v => Number(v.toFixed(4))

/** A colour as CSS `color(display-p3 r g b)`, with ` / a` when it is translucent. */
export function p3(color) {
  const { r, g, b, a } = toDisplayP3(color)
  const alpha = a < 1 ? ` / ${p3Channel(a)}` : ''
  return `color(display-p3 ${[r, g, b].map(p3Channel).join(' ')}${alpha})`
}

/** A colour's entry: hex and Display P3 for native colour types, the exact oklch, and a flag when hex lost chroma. */
const valueOf = value =>
  value.kind === 'color'
    ? {
        hex: hex(value),
        p3: p3(value),
        oklch: format(value),
        ...(inSrgb(value) ? {} : { srgbClipped: true }),
      }
    : format(value)

/**
 * The table of each theme: `{ theme, defaultBrand, groups, modes, brands, unevaluable }`.
 * `modes.light` and `modes.dark` hold every token for the default brand; `brands.<brand>.<mode>`
 * holds only the tokens another brand changes. `unevaluable` names the tokens with no value
 * outside a browser (a safe-area inset, a backdrop filter) and why.
 */
export function themeTables() {
  const brand = defaultBrand()
  const tokens = publicTokens()
  const native = nativeReasons()
  const byTheme = new Map()
  for (const look of lookWinners()) {
    const [theme, lookBrand, mode] = look.id.split('/')
    if (!byTheme.has(theme))
      byTheme.set(theme, {
        theme,
        defaultBrand: brand,
        groups: Object.fromEntries(tokens),
        modes: {},
        brands: {},
        unevaluable: {},
      })
    const table = byTheme.get(theme)
    const resolve = tokenResolver(look.winners)
    const values = {}
    for (const [name] of tokens) {
      try {
        const value = resolve(name.replace(/^--/, ''))
        if (value === undefined) {
          table.unevaluable[name] =
            native[name] ?? 'no declaration in this look: the stylesheet reads it with a fallback'
          continue
        }
        values[name] = valueOf(value)
      } catch (error) {
        if (!(error instanceof Unevaluable)) throw error
        table.unevaluable[name] = error.message
      }
    }
    if (lookBrand === brand) table.modes[mode] = values
    else (table.brands[lookBrand] ??= {})[mode] = values
  }
  // Keep only what another brand changes, once the default brand's values are known.
  for (const table of byTheme.values()) {
    // A token unset in one look but valued in a default-brand mode is not unevaluable.
    for (const name of Object.keys(table.unevaluable))
      if (Object.values(table.modes).some(values => name in values)) delete table.unevaluable[name]
    for (const modes of Object.values(table.brands))
      for (const [mode, values] of Object.entries(modes)) {
        const base = table.modes[mode]
        for (const name of Object.keys(values))
          if (JSON.stringify(values[name]) === JSON.stringify(base[name])) delete values[name]
      }
  }
  return [...byTheme.values()]
}

/** A theme's table as its committed file: one token per line, so a diff shows which value moved. */
export function renderThemeTable(table) {
  const line = ([key, value]) => `${JSON.stringify(key)}: ${JSON.stringify(value)}`
  const block = (object, indent) =>
    Object.entries(object)
      .map(entry => `${indent}${line(entry)}`)
      .join(',\n')
  const modes = object =>
    Object.entries(object)
      .map(([mode, values]) => `    ${JSON.stringify(mode)}: {\n${block(values, '      ')}\n    }`)
      .join(',\n')
  const brands = Object.entries(table.brands)
    .map(([brand, object]) => {
      const inner = Object.entries(object)
        .map(([mode, values]) =>
          Object.keys(values).length === 0
            ? `      ${JSON.stringify(mode)}: {}`
            : `      ${JSON.stringify(mode)}: {\n${block(values, '        ')}\n      }`
        )
        .join(',\n')
      return `    ${JSON.stringify(brand)}: {\n${inner}\n    }`
    })
    .join(',\n')
  return `{
  "$comment": "GENERATED by \`pnpm generate:design\` (packages/design/scripts/theme-values.mjs) from the token sources in packages/styles/src. Never edit by hand. Every public token of the ${table.theme} theme, resolved: modes.light and modes.dark for the default brand, brands.<brand>.<mode> for the tokens another brand changes. A colour is sRGB hex (clipped to the gamut, #rrggbbaa when translucent; srgbClipped marks a colour the clip changed), Display P3 for native colour types, and the exact oklch; any other value is the CSS text the stylesheet computes at the default window size and type scale.",
  "theme": ${JSON.stringify(table.theme)},
  "defaultBrand": ${JSON.stringify(table.defaultBrand)},
  "groups": {
${block(table.groups, '    ')}
  },
  "modes": {
${modes(table.modes)}
  },
  "brands": {
${brands}
  },
  "unevaluable": {
${block(table.unevaluable, '    ')}
  }
}
`
}
