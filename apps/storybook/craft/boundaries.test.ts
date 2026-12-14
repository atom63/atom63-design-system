// The composition policy `one-boundary` on hand-written fixtures, in Chromium.
import { afterEach, describe, expect, it } from 'vitest'

import { checkBoundaries, drawsShadow, edgesOf, toRgba } from './boundaries'

function mount(html: string) {
  const root = document.createElement('div')
  root.style.cssText = 'background: rgb(250, 250, 250); padding: 16px'
  root.innerHTML = html
  document.body.append(root)
  return root
}

afterEach(() => {
  document.body.replaceChildren()
})

const card = (style: string, text = 'Card', inner = '') =>
  `<div data-slot="card" style="width: 200px; height: 120px; ${style}">${text}${inner}</div>`

describe('edges', () => {
  it('reads any CSS colour', () => {
    expect(toRgba('rgb(255 0 0 / 0.5)')).toEqual([255, 0, 0, expect.closeTo(0.5, 1)])
    expect(toRgba('oklch(1 0 0)')).toEqual([255, 255, 255, 1])
    expect(toRgba('not a colour')).toBeNull()
  })

  it('counts outer shadows, not inset gloss or empty layers', () => {
    expect(drawsShadow('none')).toBe(false)
    expect(drawsShadow('rgba(0, 0, 0, 0) 0px 0px 0px 0px')).toBe(false)
    expect(drawsShadow('rgba(255, 255, 255, 0.5) 0px 1px 0px 0px inset')).toBe(false)
    expect(
      drawsShadow('rgba(0, 0, 0, 0) 0px 0px 0px 0px, rgba(0, 0, 0, 0.1) 0px 4px 12px -2px')
    ).toBe(true)
  })

  it('counts a fill only where it stands out from its host', () => {
    const root = mount(
      card('background: rgb(249, 249, 249)', 'Faint') +
        card('background: rgb(235, 235, 235)', 'Tinted')
    )
    const [faint, tinted] = root.querySelectorAll('[data-slot="card"]')
    expect(edgesOf(faint)).toEqual([])
    expect(edgesOf(tinted)).toEqual(['fill'])
  })
  it('takes a contact shadow as part of the border', () => {
    expect(
      drawsShadow('rgba(0, 0, 0, 0.06) 0px 1px 2px 0px, rgba(0, 0, 0, 0.04) 0px 1px 1px 0px')
    ).toBe(false)
    expect(drawsShadow('rgba(0, 0, 0, 0.16) 2px 2px 0px 0px')).toBe(true)
  })

  it('takes a fill in the surface material as the surface, not an edge', () => {
    const root = mount(
      '<style>:root { --a63-surface-panel: rgb(40, 40, 40); --a63-surface-muted: rgb(60, 60, 60) }</style>' +
        card('background: var(--a63-surface-panel); border: 1px solid gray', 'Panel') +
        card('background: var(--a63-surface-muted); border: 1px solid gray', 'Muted')
    )
    const [panel, muted] = root.querySelectorAll('[data-slot="card"]')
    expect(edgesOf(panel)).toEqual(['border'])
    expect(edgesOf(muted)).toEqual(['border', 'fill'])
  })

  it("takes a theme's gloss and texture over the material as material, any other image as an edge", () => {
    const root = mount(
      '<style>:root { --a63-surface-panel: rgb(40, 40, 40); --a63-surface-gloss: linear-gradient(rgba(255, 255, 255, 0.2), transparent); --a63-surface-texture-image: repeating-linear-gradient(rgba(0, 0, 255, 0.06) 0 1px, transparent 1px 3px) }</style>' +
        card(
          'background-color: var(--a63-surface-panel); background-image: var(--a63-surface-gloss), var(--a63-surface-texture-image); border: 1px solid gray',
          'Material'
        ) +
        card(
          'background-color: var(--a63-surface-panel); background-image: linear-gradient(red, blue); border: 1px solid gray',
          'Painted'
        )
    )
    const [material, painted] = root.querySelectorAll('[data-slot="card"]')
    expect(edgesOf(material)).toEqual(['border'])
    expect(edgesOf(painted)).toEqual(['border', 'fill'])
  })
})

describe('one-boundary', () => {
  it('catches a surface with a border and a shadow', () => {
    mount(card('border: 1px solid rgb(200, 200, 200); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1)'))
    expect(checkBoundaries(document.body)).toEqual([
      {
        rule: 'one-boundary',
        element: 'div[slot=card] "Card"',
        detail: 'draws border, shadow; a surface draws one edge',
      },
    ])
  })

  it('passes a surface with one edge, and a popup whose fill hides what is under it', () => {
    mount(
      card('border: 1px solid rgb(200, 200, 200)') +
        '<div data-slot="popover-content" style="width: 200px; height: 80px; background: white; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1)">Popover</div>'
    )
    expect(checkBoundaries(document.body)).toEqual([])
  })

  it('lets a floating surface draw one edge plus its elevation', () => {
    mount(
      '<style>:root { --a63-overlay-shadow: 0 8px 24px rgba(0, 0, 0, 0.2) }</style>' +
        '<div data-slot="popover-content" style="width: 200px; height: 80px; background: white; border: 1px solid gray; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2)">Popover</div>' +
        '<div style="width: 200px; height: 80px; background: white; border: 1px solid gray; box-shadow: var(--a63-overlay-shadow)">Menu</div>'
    )
    expect(checkBoundaries(document.body)).toEqual([])
  })

  it('leaves controls alone, even painted with a surface token', () => {
    mount(
      '<style>:root { --a63-surface-muted: rgb(230, 230, 230) }</style>' +
        '<button style="width: 120px; height: 32px; background: var(--a63-surface-muted); border: 1px solid gray; box-shadow: 0 1px 2px black">Save</button>'
    )
    expect(checkBoundaries(document.body)).toEqual([])
  })

  it('counts a consumer element painted with a surface token', () => {
    mount(
      '<style>:root { --a63-surface-muted: rgb(230, 230, 230) }</style>' +
        '<section style="width: 200px; height: 80px; background: var(--a63-surface-muted); border: 1px solid gray">Panel</section>'
    )
    expect(checkBoundaries(document.body).map(v => v.element)).toEqual(['section "Panel"'])
  })
})

describe('nested-outline', () => {
  it('catches a bordered surface directly inside another', () => {
    mount(
      card(
        'border: 1px solid gray; padding: 16px',
        'Outer',
        card('border: 1px solid gray; width: 120px; height: 40px', 'Inner')
      )
    )
    expect(checkBoundaries(document.body)).toEqual([
      expect.objectContaining({ rule: 'nested-outline', element: 'div[slot=card] "Inner"' }),
    ])
  })

  it('passes a bordered surface inside a filled one', () => {
    mount(
      card(
        'background: rgb(235, 235, 235); padding: 16px',
        'Outer',
        card('border: 1px solid gray; width: 120px; height: 40px', 'Inner')
      )
    )
    expect(checkBoundaries(document.body)).toEqual([])
  })
})
