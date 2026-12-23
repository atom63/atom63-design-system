import { personalizationAxes } from '../../../ui-foundation/src/axes'
import { afterEach, describe, expect, it } from 'vitest'
import { resetRoot, root } from '../test/apply-styles'

/**
 * The theme gives the default, the user's choice wins: every appearance axis has to change what is
 * drawn in every theme and mode. A theme that declares one of these values as a constant hides the
 * axis, and this test names the theme, the mode, the axis value and the token.
 */

afterEach(resetRoot)

/** The CSS property a token is read through, so that it is computed and not only substituted. */
type Reads = Readonly<Record<string, string>>

/** What each axis must reach. A new appearance axis fails the first test until it is listed. */
const REACHES: Readonly<Record<string, Reads>> = {
  brand: { '--a63-action-primary': 'color', '--a63-focus-ring': 'color' },
  // Modern keeps a white page and panel in light mode, so there the greys show in the muted fill.
  surface: {
    '--a63-surface-page': 'color',
    '--a63-surface-panel': 'color',
    '--a63-surface-muted': 'color',
  },
  surfaceTint: {
    '--a63-surface-page': 'color',
    '--a63-surface-panel': 'color',
    '--a63-surface-overlay': 'color',
  },
  typeScale: {
    '--typography-base-font-size': 'font-size',
    '--a63-control-font-size-md': 'font-size',
  },
  radius: {
    '--radius-lg': 'border-top-left-radius',
    '--a63-control-radius': 'border-top-left-radius',
  },
  panel: { '--a63-surface-panel': 'color', '--a63-surface-overlay': 'color' },
  font: { '--a63-font-app': 'font-family', '--a63-control-font-family': 'font-family' },
  density: { '--a63-spacing-group': 'width' },
}

/** Axes that are not a look of their own over a theme: the theme itself and the mode it is drawn in. */
const FRAME = new Set(['theme', 'mode'])

const axes = Object.values(personalizationAxes).filter(
  axis =>
    (axis.category === 'appearance' || axis.id === 'density') && axis.runtime && !FRAME.has(axis.id)
)

function read(reads: Reads): Record<string, string> {
  const probe = document.createElement('div')
  document.body.append(probe)
  const values = Object.fromEntries(
    Object.entries(reads).map(([token, property]) => {
      probe.style.setProperty(property, `var(${token})`)
      return [token, getComputedStyle(probe).getPropertyValue(property)]
    })
  )
  probe.remove()
  return values
}

/** The values each token takes over an axis, set on the root the way applyPersonalization does. */
function looks(axis: (typeof axes)[number], reads: Reads): Map<string, Set<string>> {
  const seen = new Map(Object.keys(reads).map(token => [token, new Set<string>()]))
  for (const value of axis.values) {
    if (axis.mechanism === 'scalar') root().style.setProperty(axis.attribute, value)
    else root().setAttribute(axis.attribute, value)
    for (const [token, drawn] of Object.entries(read(reads))) seen.get(token)?.add(drawn)
  }
  return seen
}

function frame(theme: string, mode: string) {
  resetRoot()
  root().setAttribute('data-a63-theme', theme)
  root().setAttribute('data-a63-mode', mode)
  root().classList.toggle('dark', mode === 'dark')
}

describe('every appearance axis works in every theme', () => {
  it('knows what each axis reaches', () => {
    expect(axes.map(axis => axis.id).sort()).toEqual(Object.keys(REACHES).sort())
  })

  for (const axis of axes)
    it(`${axis.id} changes what each theme draws, as often as in the default theme`, () => {
      const reads = REACHES[axis.id] ?? {}
      const dead: string[] = []
      for (const mode of ['light', 'dark']) {
        frame(personalizationAxes.theme.default, mode)
        const expected = looks(axis, reads)
        expect(Math.max(...[...expected.values()].map(values => values.size))).toBeGreaterThan(1)
        for (const theme of personalizationAxes.theme.values) {
          frame(theme, mode)
          for (const [token, values] of looks(axis, reads)) {
            const wanted = expected.get(token)?.size ?? 0
            if (values.size < wanted)
              dead.push(`${theme}/${mode}: ${token} takes ${values.size} values, not ${wanted}`)
          }
        }
      }
      expect(dead).toEqual([])
    })
})
