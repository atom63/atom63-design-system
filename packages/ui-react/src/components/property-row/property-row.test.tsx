import { propertyRowContract } from '@atom63/ui-foundation'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { PropertyRow } from './property-row'

describe('PropertyRow', () => {
  it('renders a named group with the default orientation and size', () => {
    const { container } = render(
      <PropertyRow label="Detail" value="44">
        <input aria-label="Detail value" />
      </PropertyRow>
    )
    const row = container.querySelector('[data-slot="property-row"]')
    expect(row).toHaveAttribute('data-orientation', propertyRowContract.defaultOrientation)
    expect(row).toHaveAttribute('data-size', propertyRowContract.defaultSize)
    expect(screen.getByRole('group', { name: 'Detail' })).toBe(row)
    expect(container.querySelector('[data-slot="property-row-value"]')).toHaveTextContent('44')
  })

  it('labels its control with labelFor', () => {
    render(
      <PropertyRow label="Seed" labelFor="seed">
        <input id="seed" />
      </PropertyRow>
    )
    expect(screen.getByLabelText('Seed')).toHaveAttribute('id', 'seed')
    expect(screen.queryByRole('group')).toBeNull()
  })

  it('renders actions and marks a disabled row', () => {
    const { container } = render(
      <PropertyRow actions={<button type="button">Reset</button>} disabled label="Scale" />
    )
    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument()
    expect(container.querySelector('[data-slot="property-row"]')).toHaveAttribute('data-disabled')
    expect(container.querySelector('[data-slot="property-row-control"]')).toBeNull()
  })
})
