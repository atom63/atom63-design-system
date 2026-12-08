import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { BRAND_OPTIONS } from '../core/options'
import { SwatchTokenControl } from './swatch-token-control'

const brandSwatch = (id: string) =>
  id === 'auto' ? 'linear-gradient(135deg, red, blue)' : `var(--color-${id}-500)`

describe('SwatchTokenControl', () => {
  it('renders a radio per swatch, named by the option, and calls onChange with the id', () => {
    const onChange = vi.fn()
    render(
      <SwatchTokenControl
        onChange={onChange}
        options={BRAND_OPTIONS}
        swatch={brandSwatch}
        value="blue"
      />
    )
    // The accessible name is the option name (Orange), though the visible content is a swatch
    expect(screen.getByRole('radio', { name: 'Blue' })).toBeChecked()
    fireEvent.click(screen.getByRole('radio', { name: 'Orange' }))
    expect(onChange).toHaveBeenCalledWith('orange')
  })
})
