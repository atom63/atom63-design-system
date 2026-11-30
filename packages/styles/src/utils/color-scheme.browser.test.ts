import { afterEach, describe, expect, it } from 'vitest'
import { root } from '../test/apply-styles'

/* Browser-drawn UI (date pickers, select options, autofill) follows
   color-scheme, not the tokens, so it has to change with the mode. */
const scheme = (el: Element) => getComputedStyle(el).colorScheme

describe('color-scheme', () => {
  afterEach(() => {
    root().classList.remove('light', 'dark')
    root().removeAttribute('data-a63-mode')
    document.body.replaceChildren()
  })

  it('is light by default and dark with the dark class or attribute', () => {
    expect(scheme(root())).toBe('light')
    root().classList.add('dark')
    expect(scheme(root())).toBe('dark')
    root().classList.remove('dark')
    root().setAttribute('data-a63-mode', 'dark')
    expect(scheme(root())).toBe('dark')
  })

  it('follows a nested mode scope', () => {
    root().classList.add('dark')
    const region = document.createElement('div')
    region.className = 'light'
    const inner = document.createElement('input')
    region.append(inner)
    document.body.append(region)
    expect(scheme(inner)).toBe('light')
  })
})
