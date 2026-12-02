import { numberFieldContract } from '@atom63/ui-foundation'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { NumberField } from './number-field'

describe('NumberField', () => {
  it('renders its slot with the default size', () => {
    const { container } = render(<NumberField aria-label="Seed" defaultValue={3} />)
    const element = container.querySelector('[data-slot="number-field"]')
    expect(element).toHaveAttribute('data-size', numberFieldContract.defaultSize)
    expect(screen.getByRole('textbox', { name: 'Seed' })).toHaveValue('3')
  })

  it('applies the given size to the field chrome', () => {
    const { container } = render(<NumberField aria-label="Seed" size="sm" />)
    expect(container.querySelector('[data-slot="number-field"]')).toHaveAttribute('data-size', 'sm')
    expect(container.querySelector('[data-slot="input-group"]')).toHaveAttribute('data-size', 'sm')
  })

  it('steps with its buttons and reports the new value', () => {
    const onValueChange = vi.fn()
    render(<NumberField aria-label="Seed" defaultValue={5} onValueChange={onValueChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'Increase' }))
    expect(onValueChange).toHaveBeenLastCalledWith(6, expect.anything())
    fireEvent.click(screen.getByRole('button', { name: 'Decrease' }))
    expect(onValueChange).toHaveBeenLastCalledWith(5, expect.anything())
  })

  it('names its step buttons with the given labels and can hide them', () => {
    const { rerender } = render(
      <NumberField aria-label="Seed" decrementLabel="减少" incrementLabel="增加" />
    )
    expect(screen.getByRole('button', { name: '增加' })).toBeInTheDocument()
    rerender(<NumberField aria-label="Seed" showSteppers={false} />)
    expect(screen.queryByRole('button')).toBeNull()
  })
})
