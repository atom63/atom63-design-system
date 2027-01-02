// The width and the place of a control in its row, measured in Chromium: jsdom has no layout.
import '@atom63/styles'
import '../../styles/index.css'

import { render } from '@testing-library/react'

import { Checkbox } from '../checkbox'
import { Switch } from '../switch'
import { PropertyRow } from './property-row'

describe('PropertyRow', () => {
  it.each([
    ['switch', <Switch aria-label="On" key="switch" />],
    ['checkbox', <Checkbox aria-label="On" key="checkbox" />],
  ])('leaves a %s its own size, at the end of a horizontal row', (slot, control) => {
    const { container } = render(
      <div style={{ width: 320 }}>
        {control}
        <PropertyRow label="Grid" orientation="horizontal">
          {control}
        </PropertyRow>
      </div>
    )
    const [alone, inRow] = [...container.querySelectorAll(`[data-slot='${slot}']`)].map(element =>
      element.getBoundingClientRect()
    )
    const row = container.querySelector(`[data-slot='property-row']`)?.getBoundingClientRect()
    expect(inRow?.width).toBe(alone?.width)
    expect(inRow?.right).toBeCloseTo(row?.right ?? 0, 0)
  })
})
