// Where the thumb lands, which jsdom does not lay out.
import '@atom63/styles'
import '../../styles/index.css'
import './color-slider-control.css'

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'

import { UIProvider } from '../../provider'
import { ColorRangeControl } from './color-slider-control'

afterEach(cleanup)

describe('a colour slider', () => {
  it.each([0, 100])('keeps its thumb inside its column at %i', value => {
    render(
      <UIProvider formFactor="phone" theme="macos">
        <div data-testid="column" style={{ width: 358 }}>
          <ColorRangeControl
            from="var(--a63-text-secondary)"
            label="Tint"
            onChange={() => {}}
            to="var(--a63-action-primary)"
            value={value}
          />
        </div>
      </UIProvider>
    )
    const column = screen.getByTestId('column').getBoundingClientRect()
    const thumb = screen
      .getByRole('slider', { name: 'Tint' })
      .closest('[data-slot=slider-thumb]')
      ?.getBoundingClientRect()
    const gap = value === 0 ? (thumb?.left ?? 0) - column.left : column.right - (thumb?.right ?? 0)
    expect(gap).toBeCloseTo(0, 0)
  })
})
