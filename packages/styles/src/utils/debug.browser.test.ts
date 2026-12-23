import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import './debug.css'
import '../test/apply-styles'

/* Each group has its own line, so the line says which group an element landed in. */
const GROUPS: Record<string, string> = {
  '1px dashed': 'layout',
  '1px solid': 'text or media',
  '2px solid': 'interactive',
  '3px solid': 'warning',
}

function groupOf(html: string): string | undefined {
  const host = document.createElement('div')
  host.innerHTML = html
  document.body.append(host)
  const target = host.querySelector('[data-target]')
  if (!target) throw new Error('no [data-target] in the fixture')
  const style = getComputedStyle(target)
  return GROUPS[`${style.outlineWidth} ${style.outlineStyle}`]
}

describe('debug outlines', () => {
  beforeEach(() => document.body.classList.add('debug-mode'))
  afterEach(() => {
    document.body.classList.remove('debug-mode')
    document.body.replaceChildren()
  })

  it.each([
    ['<div data-target class="menu card"><b>x</b></div>', 'layout'],
    ['<div data-target>only text</div>', 'text or media'],
    ['<p data-target>a <b>b</b></p>', 'text or media'],
    ['<img data-target alt="">', 'text or media'],
    ['<button data-target>x</button>', 'interactive'],
    ['<div data-target role="switch" tabindex="0"><b>x</b></div>', 'interactive'],
    ['<label>Name <input data-target></label>', 'interactive'],
    ['<img data-target>', 'warning'],
    ['<input data-target>', 'warning'],
  ])('%s is %s', (html, group) => {
    expect(groupOf(html)).toBe(group)
  })

  it('leaves the background of a header alone', () => {
    const header = document.createElement('header')
    document.body.append(header)
    expect(getComputedStyle(header).backgroundColor).toBe('rgba(0, 0, 0, 0)')
  })

  it('draws nothing without the class', () => {
    document.body.classList.remove('debug-mode')
    expect(groupOf('<button data-target>x</button>')).toBeUndefined()
  })
})
