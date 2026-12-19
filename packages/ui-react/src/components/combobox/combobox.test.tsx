import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxValue,
} from './combobox'

// Base UI waits for animations before measuring; jsdom has no Web Animations API.
Element.prototype.getAnimations ??= () => []

const fruits = ['Apple', 'Banana', 'Cherry']

function Single(props: {
  defaultValue?: string | null
  disabled?: boolean
  invalid?: boolean
  onValueChange?: (value: string | null) => void
}) {
  return (
    <Combobox
      defaultValue={props.defaultValue ?? null}
      disabled={props.disabled}
      items={fruits}
      onValueChange={props.onValueChange}
    >
      <ComboboxInput aria-label="Fruit" invalid={props.invalid} placeholder="Pick a fruit" />
      <ComboboxPopup>
        <ComboboxEmpty>No fruit found.</ComboboxEmpty>
        <ComboboxList>
          {(fruit: string) => (
            <ComboboxItem key={fruit} value={fruit}>
              {fruit}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxPopup>
    </Combobox>
  )
}

function Multiple(props: { defaultValue?: string[]; onValueChange?: (value: string[]) => void }) {
  return (
    <Combobox
      defaultValue={props.defaultValue ?? []}
      items={fruits}
      multiple
      onValueChange={props.onValueChange}
    >
      <ComboboxChips>
        <ComboboxValue>
          {(value: string[]) => (
            <>
              {value.map(fruit => (
                <ComboboxChip key={fruit}>{fruit}</ComboboxChip>
              ))}
              <ComboboxChipsInput aria-label="Fruits" />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxPopup>
        <ComboboxList>
          {(fruit: string) => (
            <ComboboxItem key={fruit} value={fruit}>
              {fruit}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxPopup>
    </Combobox>
  )
}

/* Base UI opens the list on the trigger's mousedown. user-event's pointer
   sequence in jsdom does not reach that handler, so the press is fired here. */
function pressTrigger() {
  const trigger = screen.getByRole('button', { name: 'Show options' })
  fireEvent.mouseDown(trigger)
  fireEvent.mouseUp(trigger)
  fireEvent.click(trigger)
}

const options = () => screen.queryAllByRole('option').map(option => option.textContent)

describe('Combobox', () => {
  it("draws its field and chips frame with Input's recipe", () => {
    const single = render(<Single />)
    const field = single.getByRole('combobox', { name: 'Fruit' })
    expect(field).toHaveClass('a63-Input-field')
    expect(field.closest('.a63-InputGroup')).toHaveAttribute('data-variant', 'default')
    single.unmount()
    const multiple = render(<Multiple />)
    const chips = multiple.getByRole('combobox', { name: 'Fruits' }).closest('.a63-Combobox-chips')
    expect(chips).toHaveClass('a63-InputGroup')
    expect(chips).toHaveAttribute('data-size', 'md')
  })

  it('filters the list as you type', async () => {
    const user = userEvent.setup()
    render(<Single />)
    await user.type(screen.getByRole('combobox', { name: 'Fruit' }), 'an')
    expect(options()).toEqual(['Banana'])
  })

  it('says so when nothing matches', async () => {
    const user = userEvent.setup()
    render(<Single />)
    await user.type(screen.getByRole('combobox', { name: 'Fruit' }), 'zz')
    expect(options()).toEqual([])
    expect(screen.getByText('No fruit found.')).toHaveAttribute('data-slot', 'combobox-empty')
  })

  it('sets the value, closes and shows the label', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Single onValueChange={onValueChange} />)
    const input = screen.getByRole('combobox', { name: 'Fruit' })
    pressTrigger()
    await user.click(screen.getByRole('option', { name: 'Cherry' }))
    expect(onValueChange).toHaveBeenLastCalledWith('Cherry', expect.anything())
    expect(input).toHaveValue('Cherry')
    expect(input).toHaveAttribute('aria-expanded', 'false')
  })

  it('marks the chosen item with the check', async () => {
    render(<Single defaultValue="Banana" />)
    pressTrigger()
    const chosen = screen.getByRole('option', { name: 'Banana' })
    expect(chosen).toHaveAttribute('aria-selected', 'true')
    expect(chosen.querySelector('[data-slot="combobox-item-indicator"] svg')).not.toBeNull()
    const other = screen.getByRole('option', { name: 'Apple' })
    expect(other.querySelector('[data-slot="combobox-item-indicator"]')).toBeNull()
  })

  it('shows several values as chips', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Multiple onValueChange={onValueChange} />)
    await user.click(screen.getByRole('combobox', { name: 'Fruits' }))
    await user.click(screen.getByRole('option', { name: 'Apple' }))
    await user.click(screen.getByRole('option', { name: 'Cherry' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['Apple', 'Cherry'], expect.anything())
    const chips = document.querySelectorAll('[data-slot="combobox-chip"]')
    expect([...chips].map(chip => chip.textContent)).toEqual(['Apple', 'Cherry'])
    expect(chips[0]).toHaveAttribute('data-variant', 'muted')
    // The list stays open for the next pick.
    expect(screen.getByRole('combobox', { name: 'Fruits' })).toHaveAttribute(
      'aria-expanded',
      'true'
    )
  })

  it('removes a value from its chip', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Multiple defaultValue={['Apple', 'Banana']} onValueChange={onValueChange} />)
    await user.click(screen.getByRole('button', { name: 'Remove Apple' }))
    expect(onValueChange).toHaveBeenLastCalledWith(['Banana'], expect.anything())
  })

  it('opens and moves the highlight with the arrow keys', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Single onValueChange={onValueChange} />)
    const input = screen.getByRole('combobox', { name: 'Fruit' })
    await user.click(input)
    await user.keyboard('{ArrowDown}')
    expect(input).toHaveAttribute('aria-expanded', 'true')
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('option', { name: 'Banana' })).toHaveAttribute('data-highlighted')
    await user.keyboard('{Enter}')
    expect(onValueChange).toHaveBeenLastCalledWith('Banana', expect.anything())
  })

  it('closes on Escape and keeps the value', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Single defaultValue="Apple" onValueChange={onValueChange} />)
    const input = screen.getByRole('combobox', { name: 'Fruit' })
    pressTrigger()
    expect(input).toHaveAttribute('aria-expanded', 'true')
    // The trigger hands focus to the input after the press, and Escape reaches the popup from
    // there; the close settles after the popup's exit, so both are awaited rather than read at once.
    await waitFor(() => expect(input).toHaveFocus())
    await user.keyboard('{Escape}')
    await waitFor(() => expect(input).toHaveAttribute('aria-expanded', 'false'))
    expect(input).toHaveValue('Apple')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('takes no input while disabled', async () => {
    const onValueChange = vi.fn()
    render(<Single disabled onValueChange={onValueChange} />)
    const input = screen.getByRole('combobox', { name: 'Fruit' })
    expect(input).toBeDisabled()
    pressTrigger()
    expect(input).toHaveAttribute('aria-expanded', 'false')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('marks an invalid field for assistive technology', () => {
    render(<Single invalid />)
    const input = screen.getByRole('combobox', { name: 'Fruit' })
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input.closest('[data-slot="combobox-input-group"]')).toHaveAttribute('data-invalid')
  })

  it('keeps combobox and option semantics', async () => {
    render(<Single defaultValue="Apple" />)
    const input = screen.getByRole('combobox', { name: 'Fruit' })
    expect(input).toHaveAttribute('aria-expanded', 'false')
    pressTrigger()
    const listbox = screen.getByRole('listbox')
    expect(input).toHaveAttribute('aria-controls', listbox.id)
    expect(within(listbox).getAllByRole('option')).toHaveLength(3)
    expect(within(listbox).getByRole('option', { name: 'Apple' })).toHaveAttribute(
      'aria-selected',
      'true'
    )
    expect(within(listbox).getByRole('option', { name: 'Cherry' })).toHaveAttribute(
      'aria-selected',
      'false'
    )
  })
})
