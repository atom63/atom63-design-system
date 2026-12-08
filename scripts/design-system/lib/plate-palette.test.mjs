import assert from 'node:assert/strict'
import test from 'node:test'

import {
  contrast,
  hex,
  oklchToRgb,
  platePalette,
  plateScopeCss,
  FALLBACK_RAMP,
  mixOklab,
  quantize,
  rgbToOklab,
  THEME_SURFACES,
} from './plate-palette.mjs'

const repeat = (rgb, count) => Array.from({ length: count }, () => rgb)
// A light plate: a pale sky (the safe area), a dark ridge and a small red light.
const SKY = [232, 236, 240]
const RIDGE = [20, 26, 34]
const RED = [214, 40, 38]
const plate = [
  ...repeat(SKY, 600),
  ...repeat(RIDGE, 340),
  ...repeat(RED, 20),
  ...repeat([120, 128, 136], 40),
]

test('contrast follows WCAG: black on white is 21:1', () => {
  assert.equal(contrast([0, 0, 0], [255, 255, 255]).toFixed(1), '21.0')
})

test('oklch round-trips through OKLab for an in-gamut colour', () => {
  const lab = rgbToOklab([214, 40, 38])
  const h = (Math.atan2(lab.b, lab.a) * 180) / Math.PI
  assert.deepEqual(oklchToRgb(lab.l, Math.hypot(lab.a, lab.b), h), [214, 40, 38])
})

test('quantize finds the plate clusters, heaviest first', () => {
  const clusters = quantize(plate, 4)
  assert.equal(hex(clusters[0].rgb), hex(SKY))
  assert.ok(clusters.some(cluster => hex(cluster.rgb) === hex(RED)))
})

test('the roles: page from the safe area, ink on the far side, accent most chromatic', () => {
  const palette = platePalette({
    plate: quantize(plate, 4),
    safeArea: quantize(repeat(SKY, 50), 1),
  })
  assert.equal(palette.mode, 'light')
  assert.equal(hex(palette.roles.page), hex(SKY))
  assert.equal(hex(palette.roles.accent), hex(RED))
  assert.ok(contrast(palette.roles.ink, palette.roles.page) >= 7)
  assert.deepEqual(palette.problems, [])
})

test('tertiary text keeps AA and secondary a 1.3 step above it, on both tones', () => {
  const { surfaces } = platePalette({
    plate: quantize(plate, 4),
    safeArea: quantize(repeat(SKY, 50), 1),
  })
  for (const [tone, secondary, tertiary] of [
    [surfaces.light, surfaces.secondaryOnLight, surfaces.tertiaryOnLight],
    [surfaces.dark, surfaces.secondaryOnDark, surfaces.tertiaryOnDark],
  ]) {
    assert.ok(contrast(tertiary, tone) >= 4.5)
    assert.ok(contrast(secondary, tone) / contrast(tertiary, tone) >= 1.3)
  }
})

test('picks the text against the theme fills too, not the plate page alone', () => {
  // A black and white plate: in the dark band the page is black, but the panel, field and muted
  // fills keep the theme's, which are lighter (modern dark gray/mauve muted). Tertiary picked against
  // black alone fell to about 4:1 there.
  const bw = [...repeat([255, 255, 255], 60), ...repeat([0, 0, 0], 40)]
  const palette = platePalette({
    plate: quantize(bw, 2),
    safeArea: quantize(repeat([255, 255, 255], 10), 1),
  })
  const { surfaces } = palette
  assert.ok(contrast(surfaces.tertiaryOnDark, THEME_SURFACES.dark) >= 4.5)
  assert.ok(contrast(surfaces.secondaryOnDark, THEME_SURFACES.dark) >= 4.5)
  assert.ok(contrast(surfaces.tertiaryOnLight, THEME_SURFACES.light) >= 4.5)
  assert.deepEqual(palette.problems, [])
  // A lighter dark fill passed in moves the text with it.
  const lifted = platePalette({
    plate: quantize(bw, 2),
    safeArea: quantize(repeat([255, 255, 255], 10), 1),
    surfaces: { light: THEME_SURFACES.light, dark: [60, 60, 64] },
  })
  assert.ok(contrast(lifted.surfaces.tertiaryOnDark, [60, 60, 64]) >= 4.5)
  assert.ok(
    contrast(lifted.surfaces.secondaryOnDark, [60, 60, 64]) /
      contrast(lifted.surfaces.tertiaryOnDark, [60, 60, 64]) >=
      1.3
  )
})

// The text as the stylesheet paints it at a tint (0-100), and the theme fill bound there.
const SIDES = {
  light: { tone: 'light', secondary: 900, tertiary: 800, fill: 200 },
  dark: { tone: 'dark', secondary: 50, tertiary: 100, fill: 800 },
}
function onScreen(palette, side, tint) {
  const ramp = palette.ramp ?? FALLBACK_RAMP
  const brand = step => ramp.find(entry => entry.step === step).rgb
  const { tone, secondary, tertiary, fill } = SIDES[side]
  const share = (palette.textTint[side] * tint) / 100
  const name = side === 'light' ? 'OnLight' : 'OnDark'
  return {
    secondary: mixOklab(palette.surfaces[`secondary${name}`], brand(secondary), share),
    tertiary: mixOklab(palette.surfaces[`tertiary${name}`], brand(tertiary), share),
    grounds: [palette.surfaces[tone], mixOklab(THEME_SURFACES[side], brand(fill), tint / 100)],
  }
}
function assertTextHolds(palette) {
  for (const side of ['light', 'dark'])
    for (let tint = 0; tint <= 100; tint += 5) {
      const { secondary, tertiary, grounds } = onScreen(palette, side, tint)
      for (const ground of grounds) {
        const where = `${side} tint ${tint}% on ${hex(ground)}`
        assert.ok(contrast(tertiary, ground) >= 4.5, `tertiary ${where}`)
        assert.ok(contrast(secondary, ground) >= 4.5, `secondary ${where}`)
        assert.ok(contrast(secondary, ground) / contrast(tertiary, ground) >= 1.3, `step ${where}`)
      }
    }
}
const twoTone = (page, ink) =>
  platePalette({
    plate: quantize([...repeat(page, 60), ...repeat(ink, 40)], 2),
    safeArea: quantize(repeat(page, 10), 1),
  })

test('text holds after the tint mix: a mid-tone page (#848c76 on black)', () => {
  // The tertiary picked at tint 0 fell to 4.47:1 on the page at full tint, as it mixed toward a
  // brand 800 lighter than itself. The scope now mixes less of the tint where it must.
  const palette = twoTone([0x84, 0x8c, 0x76], [0, 0, 0])
  assertTextHolds(palette)
  assert.deepEqual(palette.problems, [])
})

test('text holds after the tint mix: a light grey page (#ddd on black)', () => {
  // In the dark band, secondary and tertiary both lighten toward the brand at full tint; the
  // step between them fell to 1.25.
  const palette = twoTone([0xdd, 0xdd, 0xdd], [0, 0, 0])
  assertTextHolds(palette)
  assert.deepEqual(palette.problems, [])
})

test('a grey plate keeps the theme brand and reports it', () => {
  const grey = [...repeat([230, 230, 230], 80), ...repeat([30, 30, 30], 20)]
  const palette = platePalette({
    plate: quantize(grey, 2),
    safeArea: quantize(repeat([230, 230, 230], 10), 1),
  })
  assert.equal(palette.roles.accent, null)
  assert.equal(palette.ramp, null)
  assert.match(palette.notes.join('\n'), /keeps the theme brand/)
})

test('a dark plate suggests dark mode and keeps light text on it', () => {
  const night = [
    ...repeat([10, 16, 46], 80),
    ...repeat([245, 158, 11], 10),
    ...repeat([200, 205, 215], 10),
  ]
  const palette = platePalette({
    plate: quantize(night, 3),
    safeArea: quantize(repeat([10, 16, 46], 10), 1),
  })
  assert.equal(palette.mode, 'dark')
  assert.ok(contrast(palette.surfaces.light, palette.surfaces.dark) >= 7)
})

test('the stylesheet scopes the ramp and the switched roles', () => {
  const palette = platePalette({
    plate: quantize(plate, 4),
    safeArea: quantize(repeat(SKY, 50), 1),
  })
  const css = plateScopeCss('plate-01', palette, 'plate-01/hero.webp')
  assert.match(css, /\[data-a63-plate='plate-01'\] \{\n {2}--color-auto-50: rgb\(/)
  assert.match(
    css,
    /\[data-a63-plate='plate-01'\]\[data-a63-brand\],\n\[data-a63-plate='plate-01'\] \[data-a63-mode\] \{/
  )
  assert.match(
    css,
    /--a63-surface-page: var\(--a63-if-light, rgb\(232 236 240\)\) var\(--a63-if-dark, rgb\(/
  )
  assert.match(css, /--a63-text-tertiary: var\(--a63-if-light, color-mix\(in oklab, rgb\(/)
  assert.throws(() => plateScopeCss('Plate 1', palette, 'x'), /lowercase/)
})
