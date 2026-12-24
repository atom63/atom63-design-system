// A dual-theme Shiki block takes the colours of the mode nearest to it, not of any mode above it.
import { afterEach, describe, expect, it } from 'vitest'

import './code-highlighting.css'
import './color-scheme.css'

const TOKEN =
  '<pre data-theme="dark light"><code><span style="--shiki-light: rgb(1, 1, 1); --shiki-dark: rgb(2, 2, 2)">x</span></code></pre>'

function tokenColor(html: string): string {
  document.body.innerHTML = html
  const token = document.querySelector('code span')
  return token ? getComputedStyle(token).color : ''
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('Shiki dual-theme colours', () => {
  it.each([
    ['dark', 'light', 'rgb(1, 1, 1)'],
    ['light', 'dark', 'rgb(2, 2, 2)'],
  ])('a %s page with a %s scope inside', (page, scope, expected) => {
    expect(tokenColor(`<div class="${page}"><div class="${scope}">${TOKEN}</div></div>`)).toBe(
      expected
    )
  })
})
