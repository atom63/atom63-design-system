// The composition policy `nested-radius` on hand-written fixtures, in Chromium.
import { afterEach, describe, expect, it } from 'vitest'

import { checkNestedRadius } from './nested-radius'

afterEach(() => {
  document.body.replaceChildren()
})

function nest({ inner, outer, width = 200 }: { inner: string; outer: string; width?: number }) {
  const root = document.createElement('div')
  root.innerHTML =
    `<div style="box-sizing: border-box; width: 232px; padding: 16px; border: 1px solid gray; border-radius: ${outer}">` +
    `<div><div data-slot="card" style="width: ${width}px; height: 44px; border: 1px solid gray; box-sizing: border-box; border-radius: ${inner}">Group</div></div></div>`
  document.body.append(root)
  return checkNestedRadius(document.body)
}

describe('nested-radius', () => {
  it('catches a card rounder than the panel around it', () => {
    expect(nest({ inner: '22px', outer: '14px' })).toEqual([
      {
        rule: 'nested-radius',
        element: 'div[slot=card] "Group"',
        detail: '22px corners inside the 14px corners of div "Group"',
      },
    ])
  })

  it('passes a tighter or an equal corner', () => {
    expect(nest({ inner: '10px', outer: '14px' })).toEqual([])
    expect(nest({ inner: '14px', outer: '14px' })).toEqual([])
  })

  it('leaves alone a square container, a pill and a card far from the corners', () => {
    expect(nest({ inner: '22px', outer: '0' })).toEqual([])
    expect(nest({ inner: '9999px', outer: '14px' })).toEqual([])
    expect(nest({ inner: '22px', outer: '14px', width: 80 })).toEqual([])
  })
})
