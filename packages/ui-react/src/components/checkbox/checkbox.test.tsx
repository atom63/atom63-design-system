import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Label } from '../label/label'
import { Checkbox, CheckboxGroup } from './checkbox'

describe('Checkbox', () => {
  it('renders the box with default size + slot', () => {
    const { container } = render(<Checkbox />)
    const el = container.querySelector('.a63-Checkbox')
    expect(el).not.toBeNull()
    expect(el).toHaveAttribute('data-slot', 'checkbox')
    expect(el).toHaveAttribute('data-size', 'md')
    expect(el).toHaveAttribute('role', 'checkbox')
  })

  it('applies the given size', () => {
    const { container } = render(<Checkbox size="sm" />)
    expect(container.querySelector('.a63-Checkbox')).toHaveAttribute('data-size', 'sm')
  })

  it('reflects defaultChecked as data-checked + shows the indicator', () => {
    const { container } = render(<Checkbox defaultChecked />)
    const el = container.querySelector('.a63-Checkbox')
    expect(el).toHaveAttribute('data-checked')
    expect(container.querySelector('[data-slot="checkbox-indicator"]')).not.toBeNull()
  })

  it('reflects the indeterminate state', () => {
    const { container } = render(<Checkbox indeterminate />)
    expect(container.querySelector('.a63-Checkbox')).toHaveAttribute('data-indeterminate')
  })

  it('reflects the disabled state', () => {
    const { container } = render(<Checkbox disabled />)
    expect(container.querySelector('.a63-Checkbox')).toHaveAttribute('data-disabled')
  })

  it('can hide its indicator while staying a labelled checkbox', () => {
    const { getByRole } = render(<Checkbox aria-label="Email" indicator="hidden" />)
    const box = getByRole('checkbox', { name: 'Email' })
    expect(box).toHaveAttribute('data-indicator', 'hidden')
  })

  it('toggles on a click and on Space, reporting each new value', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Checkbox aria-label="Accept" onCheckedChange={onCheckedChange} />)
    const box = screen.getByRole('checkbox', { name: 'Accept' })

    await user.click(box)
    expect(box).toHaveAttribute('aria-checked', 'true')
    expect(onCheckedChange).toHaveBeenLastCalledWith(true, expect.anything())

    await user.keyboard(' ')
    expect(box).toHaveAttribute('aria-checked', 'false')
    expect(onCheckedChange).toHaveBeenLastCalledWith(false, expect.anything())
    expect(onCheckedChange).toHaveBeenCalledTimes(2)
  })

  it('does not change while disabled', async () => {
    const user = userEvent.setup()
    const onCheckedChange = vi.fn()
    render(<Checkbox aria-label="Accept" disabled onCheckedChange={onCheckedChange} />)
    const box = screen.getByRole('checkbox', { name: 'Accept' })
    await user.click(box)
    expect(box).toHaveAttribute('aria-checked', 'false')
    expect(onCheckedChange).not.toHaveBeenCalled()
  })

  it('marks an invalid box for assistive technology', () => {
    render(<Checkbox aria-label="Accept" aria-invalid />)
    expect(screen.getByRole('checkbox', { name: 'Accept' })).toHaveAttribute('aria-invalid', 'true')
  })
})

const fruits = ['apple', 'pear', 'plum']

function Fruits(props: { defaultValue?: string[]; onValueChange?: (value: string[]) => void }) {
  return (
    <CheckboxGroup
      aria-label="Fruits"
      allValues={fruits}
      defaultValue={props.defaultValue ?? []}
      onValueChange={props.onValueChange}
    >
      <Checkbox aria-label="All fruits" parent />
      {fruits.map(fruit => (
        <Checkbox aria-label={fruit} key={fruit} value={fruit} />
      ))}
    </CheckboxGroup>
  )
}

describe('CheckboxGroup', () => {
  it('keeps the checked values of a group as one list', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Fruits onValueChange={onValueChange} />)
    await user.click(screen.getByRole('checkbox', { name: 'pear' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['pear'], expect.anything())
    await user.click(screen.getByRole('checkbox', { name: 'plum' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['pear', 'plum'], expect.anything())
    await user.click(screen.getByRole('checkbox', { name: 'pear' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['plum'], expect.anything())
  })

  it('shows a parent box mixed, checked or unchecked from its children', () => {
    const { unmount } = render(<Fruits defaultValue={['apple']} />)
    expect(screen.getByRole('checkbox', { name: 'All fruits' })).toHaveAttribute(
      'aria-checked',
      'mixed'
    )
    unmount()
    const all = render(<Fruits defaultValue={fruits} />)
    expect(screen.getByRole('checkbox', { name: 'All fruits' })).toHaveAttribute(
      'aria-checked',
      'true'
    )
    all.unmount()
    render(<Fruits />)
    expect(screen.getByRole('checkbox', { name: 'All fruits' })).toHaveAttribute(
      'aria-checked',
      'false'
    )
  })

  it('checks or clears every value from the parent box', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Fruits onValueChange={onValueChange} />)
    const parent = screen.getByRole('checkbox', { name: 'All fruits' })
    await user.click(parent)
    expect(onValueChange).toHaveBeenLastCalledWith(fruits, expect.anything())
    for (const fruit of fruits) {
      expect(screen.getByRole('checkbox', { name: fruit })).toHaveAttribute('aria-checked', 'true')
    }
    await user.click(parent)
    expect(onValueChange).toHaveBeenLastCalledWith([], expect.anything())
  })

  it('names the group for assistive technology', () => {
    render(<Fruits />)
    const group = screen.getByRole('group', { name: 'Fruits' })
    expect(group).toHaveAttribute('data-slot', 'checkbox-group')
    expect(group).toHaveClass('a63-CheckboxGroup')
  })
  it('names each box by the label wrapped around it', async () => {
    const user = userEvent.setup()
    render(
      <CheckboxGroup aria-label="Fruits" allValues={fruits} defaultValue={[]}>
        <Label>
          <Checkbox parent />
          All fruits
        </Label>
        {fruits.map(fruit => (
          <Label key={fruit}>
            <Checkbox value={fruit} />
            {fruit}
          </Label>
        ))}
      </CheckboxGroup>
    )
    for (const name of ['All fruits', ...fruits]) {
      expect(screen.getByRole('checkbox', { name })).toBeInTheDocument()
    }
    await user.click(screen.getByText('pear'))
    expect(screen.getByRole('checkbox', { name: 'pear' })).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByRole('checkbox', { name: 'All fruits' })).toHaveAttribute(
      'aria-checked',
      'mixed'
    )
  })
})
