import { afterEach, describe, expect, it } from 'vitest'
import { resetRoot, root } from '../test/apply-styles'
import { floorIn } from '../test/shadcn-floor'
import { themeIds } from '../test/themes'

/*
 * Ground: [data-a63-ground='muted'] on a container moves --a63-control-well-background, the fill of tracks and
 * quiet controls, off the muted surface the container is painted in (atom63-design-system#878).
 */

const STEP = 0.02
/*
 * The least step a chip, a key cap or a track needs to show on the page with no border. macOS dark at 0.029 and
 * Windows light at 0.015 did not; a dark step has to be wider, since it starts from so little light.
 */
const VISIBLE = { light: 0.025, dark: 0.045 }
const AA_TEXT = 4.5
const modes = ['light', 'dark'] as const
const brands = ['blue', 'orange', 'green', 'pink', 'violet', 'rose'] as const

/** Relative luminance of a painted colour. */
function luminance(css: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const context = canvas.getContext('2d')
  if (!context) throw new Error('no 2d context')
  context.fillStyle = css
  context.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0] = context.getImageData(0, 0, 1, 1).data
  const linear = (v: number) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

/** Perceived lightness: the cube root of relative luminance, which is OKLab L for greys. */
const lightness = (css: string) => Math.cbrt(luminance(css))

function contrast(a: string, b: string) {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number]
  return (high + 0.05) / (low + 0.05)
}

function paint(token: string, parent: Element) {
  const probe = document.createElement('div')
  probe.style.background = `var(${token})`
  parent.append(probe)
  const color = getComputedStyle(probe).backgroundColor
  probe.remove()
  return color
}

function ground(value: string, parent: Element = document.body) {
  const element = document.createElement('div')
  element.setAttribute('data-a63-ground', value)
  parent.append(element)
  return element
}

describe('ground', () => {
  afterEach(() => {
    for (const element of document.querySelectorAll('[data-a63-ground]')) element.remove()
    root().style.removeProperty('--a63-surface-tint')
    resetRoot()
  })

  for (const theme of themeIds) {
    for (const mode of modes) {
      it(`${theme} ${mode}: the well stays the muted surface until the ground is muted`, () => {
        root().setAttribute('data-a63-theme', theme)
        root().classList.add(mode)
        for (const [brand, tint] of brands.flatMap(b =>
          ['0%', '50%', '100%'].map(t => [b, t] as const)
        )) {
          root().setAttribute('data-a63-brand', brand)
          root().style.setProperty('--a63-surface-tint', tint)
          const muted = paint('--a63-surface-muted', document.body)
          expect(paint('--a63-control-well-background', document.body)).toBe(muted)

          const block = ground('muted')
          expect(paint('--a63-surface-muted', block), 'the container fill does not move').toBe(
            muted
          )
          const step = lightness(muted) - lightness(paint('--a63-control-well-background', block))
          expect(
            step,
            `one step below muted at brand ${brand}, tint ${tint}`
          ).toBeGreaterThanOrEqual(STEP)

          // The labels these controls draw on their resting fill.
          for (const text of ['--a63-text-primary', '--a63-text-secondary']) {
            const ratio = contrast(
              paint(text, block),
              paint('--a63-control-well-background', block)
            )
            expect(ratio, `${text} at brand ${brand}, tint ${tint}`).toBeGreaterThanOrEqual(
              floorIn(theme, text, AA_TEXT)
            )
          }

          expect(paint('--a63-control-well-background', ground('base', block))).toBe(muted)
          block.remove()

          // The sidebar surface is muted in light mode and the page in dark mode, so its well is not one step.
          const column = ground('sidebar')
          const sidebar = lightness(paint('--a63-surface-sidebar', column))
          const well = lightness(paint('--a63-control-well-background', column))
          expect(
            Math.abs(sidebar - well),
            `off the sidebar at brand ${brand}, tint ${tint}`
          ).toBeGreaterThanOrEqual(STEP)
          column.remove()
        }
      })
    }
  }

  // The looks of the two systems, whose page is a window's own grey. The other themes draw an edge.
  for (const theme of ['macos', 'windows']) {
    for (const mode of modes) {
      it(`${theme} ${mode}: the muted fill shows on the page`, () => {
        root().setAttribute('data-a63-theme', theme)
        root().classList.add(mode)
        const page = lightness(paint('--a63-surface-page', document.body))
        const muted = lightness(paint('--a63-surface-muted', document.body))
        expect(Math.abs(muted - page)).toBeGreaterThanOrEqual(VISIBLE[mode])
      })
    }
  }
})
