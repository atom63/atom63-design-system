import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ColorRailControl, ColorRangeControl } from './color-rail-control'

const OPTIONS = [
  { id: 'a', name: 'Blue' },
  { id: 'b', name: 'Orange' },
  { id: 'c', name: 'Green' },
] as const

describe('ColorRailControl', () => {
  it('names the group and each bead, and checks the chosen one', () => {
    render(
      <ColorRailControl
        label="Primary"
        onChange={() => {}}
        options={OPTIONS}
        swatch={id => `var(--color-${id})`}
        value="b"
      />
    )
    const group = screen.getByRole('radiogroup', { name: 'Primary' })
    expect(group).toBeTruthy()
    expect(screen.getByRole('radio', { name: 'Orange' })).toHaveProperty('checked', true)
    expect(screen.getByRole('radio', { name: 'Blue' })).toHaveProperty('checked', false)
  })

  it('reports a bead the user picks', () => {
    const onChange = vi.fn()
    render(
      <ColorRailControl
        label="Primary"
        onChange={onChange}
        options={OPTIONS}
        swatch={id => `var(--color-${id})`}
        value="a"
      />
    )
    fireEvent.click(screen.getByRole('radio', { name: 'Green' }))
    expect(onChange).toHaveBeenCalledWith('c')
  })

  it('rests the lens on the chosen bead and shows the end words', () => {
    render(
      <ColorRailControl
        ends={['Cool', 'Warm']}
        label="Surface"
        onChange={() => {}}
        options={OPTIONS}
        swatch={id => `var(--color-${id})`}
        value="c"
      />
    )
    const track = document.querySelector<HTMLElement>('[data-slot="color-rail-track"]')
    expect(track?.style.getPropertyValue('--a63-color-rail-at')).toBe('1')
    expect(track?.style.getPropertyValue('--a63-color-rail-selected')).toBe('var(--color-c)')
    expect(screen.getByText('Cool')).toBeTruthy()
    expect(screen.getByText('Warm')).toBeTruthy()
  })
})

describe('ColorRangeControl', () => {
  it('is a named slider that reports its value', () => {
    const onChange = vi.fn()
    render(
      <ColorRangeControl
        from="var(--from)"
        label="Surface tint"
        onChange={onChange}
        to="var(--to)"
        value={20}
        valueText="20%"
      />
    )
    const slider = screen.getByRole('slider', { name: 'Surface tint' })
    expect(slider.getAttribute('aria-valuetext')).toBe('20%')
    fireEvent.change(slider, { target: { value: '55' } })
    expect(onChange).toHaveBeenCalledWith(55)
  })
})
