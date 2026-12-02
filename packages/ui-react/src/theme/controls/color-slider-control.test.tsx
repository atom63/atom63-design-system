import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ColorRangeControl, ColorSliderControl } from './color-slider-control'

const OPTIONS = [
  { id: 'a', name: 'Blue' },
  { id: 'b', name: 'Orange' },
  { id: 'c', name: 'Green' },
] as const

describe('ColorSliderControl', () => {
  it('is a named slider that reads the chosen colour by name', () => {
    render(
      <ColorSliderControl
        label="Primary"
        onChange={() => {}}
        options={OPTIONS}
        swatch={id => `var(--color-${id})`}
        value="b"
      />
    )
    const slider = screen.getByRole('slider', { name: 'Primary' })
    expect(slider).toHaveProperty('value', '1')
    expect(slider.getAttribute('aria-valuetext')).toBe('Orange')
  })

  it('reports the next colour on an arrow key', () => {
    const onChange = vi.fn()
    render(
      <ColorSliderControl
        label="Primary"
        onChange={onChange}
        options={OPTIONS}
        swatch={id => `var(--color-${id})`}
        value="a"
      />
    )
    fireEvent.keyDown(screen.getByRole('slider', { name: 'Primary' }), { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith('b')
  })

  it('paints the track with the options and the thumb with the chosen one', () => {
    render(
      <ColorSliderControl
        ends={['Cool', 'Warm']}
        label="Surface"
        onChange={() => {}}
        options={OPTIONS}
        swatch={id => `var(--color-${id})`}
        value="c"
      />
    )
    const root = document.querySelector<HTMLElement>('[data-slot="color-slider"]')
    expect(root?.style.getPropertyValue('--a63-color-slider-thumb')).toBe('var(--color-c)')
    expect(root?.style.getPropertyValue('--a63-color-slider-track')).toBe(
      'linear-gradient(to right in oklch, var(--color-a) 0%, var(--color-b) 50%, var(--color-c) 100%)'
    )
    expect(screen.getByText('Cool')).toBeTruthy()
    expect(screen.getByText('Warm')).toBeTruthy()
  })
})

describe('ColorRangeControl', () => {
  it('is a named slider that reads its value text', () => {
    render(
      <ColorRangeControl
        from="var(--from)"
        label="Surface tint"
        onChange={() => {}}
        to="var(--to)"
        value={20}
        valueText="20%"
      />
    )
    const slider = screen.getByRole('slider', { name: 'Surface tint' })
    expect(slider.getAttribute('aria-valuetext')).toBe('20%')
  })
})
