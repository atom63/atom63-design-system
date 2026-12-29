// The weather face (white text on the condition's gradient) needs a condition. A weather or
// location tile with no `data-weather-tone` has no data to show: it holds an error or an empty
// state, and must keep the plain widget face. White text without the gradient behind it cannot
// be read on a light tile.
import { afterEach, describe, expect, it } from 'vitest'

import { root } from '../test/apply-styles'

const THEMES = ['default', 'modern', 'aqua', 'macos', 'retro', 'terminal', 'windows'] as const
const MODES = ['light', 'dark'] as const

afterEach(() => {
  root().removeAttribute('data-a63-theme')
  root().removeAttribute('data-a63-mode')
  root().classList.remove('dark', 'light')
  document.body.replaceChildren()
})

/** What a tile with these attributes paints from the widget contract. */
function face(attributes: Record<string, string>) {
  const tile = document.createElement('div')
  for (const [name, value] of Object.entries(attributes)) tile.setAttribute(name, value)
  tile.style.color = 'var(--a63-widget-foreground)'
  tile.style.backgroundColor = 'var(--a63-widget-background-color)'
  tile.style.backgroundImage = 'var(--a63-widget-background-image)'
  document.body.append(tile)
  const { color, backgroundColor, backgroundImage } = getComputedStyle(tile)
  return { color, backgroundColor, backgroundImage }
}

describe('weather face', () => {
  for (const theme of THEMES) {
    for (const mode of MODES) {
      it(`${theme} ${mode}: a tile with no condition keeps the plain widget face`, () => {
        if (theme !== 'default') root().setAttribute('data-a63-theme', theme)
        root().setAttribute('data-a63-mode', mode)
        root().classList.add(mode)

        const plain = face({})
        expect(face({ 'data-widget-kind': 'weather' })).toEqual(plain)
        expect(face({ 'data-widget-kind': 'location' })).toEqual(plain)
        expect(face({ 'data-widget-kind': 'weather', 'data-weather-tone': 'rain' })).not.toEqual(
          plain
        )
      })
    }
  }
})
