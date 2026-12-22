// @vitest-environment jsdom
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Container } from '../container'
import { GridChrome } from './chrome'
import { GridGuides } from './guides'
import { GridRule } from './rule'
import { GRID_CHROME_VARS } from './style'

describe('GridChrome', () => {
  it('marks its tone and line style and keeps the caller overrides', () => {
    const { container } = render(
      <GridChrome
        lineStyle="solid"
        style={{
          [GRID_CHROME_VARS.lineColor]: 'red',
          [GRID_CHROME_VARS.guideColor]: 'blue',
          [GRID_CHROME_VARS.crosshairColor]: 'green',
        }}
        tone="strong"
      >
        <GridRule />
      </GridChrome>
    )

    const chrome = container.querySelector<HTMLElement>('[data-slot="grid-chrome"]')
    expect(chrome).toHaveAttribute('data-tone', 'strong')
    expect(chrome).toHaveAttribute('data-line-style', 'solid')
    expect(chrome?.style.getPropertyValue(GRID_CHROME_VARS.lineColor)).toBe('red')
    expect(chrome?.style.getPropertyValue(GRID_CHROME_VARS.guideColor)).toBe('blue')
    expect(chrome?.style.getPropertyValue(GRID_CHROME_VARS.crosshairColor)).toBe('green')
    // The recipe draws the tone: no colour is written inline.
    expect(
      render(<GridChrome>{null}</GridChrome>).container.firstElementChild?.getAttribute('style')
    ).toBeNull()
  })

  it('hides the rails, rules and guides from assistive technology', () => {
    const { container } = render(
      <GridChrome>
        <GridRule />
        <GridGuides />
      </GridChrome>
    )

    for (const slot of ['grid-chrome-rails-root', 'grid-rule', 'grid-guides']) {
      expect(container.querySelector(`[data-slot="${slot}"]`)).toHaveAttribute(
        'aria-hidden',
        'true'
      )
    }
  })

  it('places guides and crosshairs by logical sides', () => {
    const { container } = render(
      <GridChrome>
        <GridRule />
        <GridGuides columns={4} />
      </GridChrome>
    )

    const guides = [...container.querySelectorAll<HTMLElement>('[data-slot="grid-guide"]')]
    expect(guides.map(guide => guide.style.getPropertyValue('--grid-guide-at'))).toEqual([
      '25%',
      '50%',
      '75%',
    ])
    expect(guides.every(guide => guide.style.left === '')).toBe(true)
    const marks = container.querySelectorAll('[data-slot="grid-rule-crosshairs"] svg')
    expect(marks[0]).toHaveClass('a63-GridRule-crosshair-start')
    expect(marks[1]).toHaveClass('a63-GridRule-crosshair-end')
    expect(marks[0]?.getAttribute('style')).toBeNull()
  })

  it('draws container rails only when the chrome has none', () => {
    const rails = (fixedRails: boolean) =>
      render(
        <GridChrome fixedRails={fixedRails}>
          <Container chrome="grid">{null}</Container>
        </GridChrome>
      ).container.querySelector('[data-slot="container"]')

    expect(rails(false)).toHaveAttribute('data-chrome', 'grid')
    expect(rails(true)).not.toHaveAttribute('data-chrome')
  })
})
