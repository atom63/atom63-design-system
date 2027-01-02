import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import type { DateRange } from 'react-day-picker'
import { describe, expect, it, vi } from 'vitest'

import { DatePicker } from './date-picker'

// Base UI waits for animations before it unmounts a popup; jsdom has no Web Animations API.
Element.prototype.getAnimations ??= () => []

const dec15 = new Date(2026, 11, 15)
const day = (name: RegExp) => screen.getByRole('button', { name })

describe('DatePicker', () => {
  it('opens on the chosen month with the day selected', async () => {
    const user = userEvent.setup()
    render(<DatePicker aria-label="Due" defaultValue={dec15} locale="en-US" />)
    await user.click(screen.getByRole('button', { name: /^Due/ }))
    expect(screen.getByRole('grid', { name: 'December 2026' })).toBeInTheDocument()
    expect(day(/December 15, 2026/)).toHaveAccessibleName(/selected/)
    // Focus lands on the chosen day, ready for the arrow keys.
    expect(day(/December 15, 2026/)).toHaveFocus()
    expect(document.querySelector('[data-slot="date-picker-calendar"]')).not.toBeNull()
  })

  it('sets the date, closes and returns focus', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DatePicker
        aria-label="Due"
        defaultValue={dec15}
        locale="en-US"
        onValueChange={onValueChange}
      />
    )
    const field = screen.getByRole('button', { name: /^Due/ })
    await user.click(field)
    await user.click(day(/December 18, 2026/))
    expect(onValueChange).toHaveBeenLastCalledWith(new Date(2026, 11, 18))
    expect(screen.queryByRole('grid')).toBeNull()
    expect(field).toHaveTextContent('Dec 18, 2026')
    expect(field).toHaveFocus()
  })

  it('picks a range and closes after its second end', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DatePicker
        aria-label="Trip"
        defaultValue={{ from: dec15, to: undefined }}
        locale="en-US"
        mode="range"
        onValueChange={onValueChange}
      />
    )
    await user.click(screen.getByRole('button', { name: /^Trip/ }))
    await user.click(day(/December 3, 2026/))
    expect(screen.getByRole('grid')).toBeInTheDocument()
    await user.click(day(/December 9, 2026/))
    expect(onValueChange).toHaveBeenLastCalledWith({
      from: new Date(2026, 11, 3),
      to: new Date(2026, 11, 9),
    })
    expect(screen.queryByRole('grid')).toBeNull()
    expect(screen.getByRole('button', { name: /^Trip/ })).toHaveTextContent('Dec 3 – 9, 2026')
  })

  it('writes the date in the locale, or the placeholder', () => {
    const { rerender } = render(
      <DatePicker aria-label="Due" defaultValue={dec15} key="a" locale="zh-CN" />
    )
    expect(screen.getByRole('button', { name: /^Due/ })).toHaveTextContent('2026年12月15日')
    rerender(<DatePicker aria-label="Due" key="b" placeholder="Pick a due date" />)
    const value = document.querySelector('[data-slot="date-picker-value"]')
    expect(value).toHaveTextContent('Pick a due date')
    expect(value).toHaveAttribute('data-placeholder')
  })

  it('closes on Escape and keeps the date', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DatePicker
        aria-label="Due"
        defaultValue={dec15}
        locale="en-US"
        onValueChange={onValueChange}
      />
    )
    const field = screen.getByRole('button', { name: /^Due/ })
    await user.click(field)
    // Escape reaches the popup once focus has landed on the chosen day, and the popup unmounts
    // after its exit transition, so both are awaited rather than read at once.
    const grid = await screen.findByRole('grid')
    await waitFor(() => expect(grid).toContainElement(document.activeElement as HTMLElement))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('grid')).toBeNull())
    expect(field).toHaveTextContent('Dec 15, 2026')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  it('does not open while disabled', async () => {
    const user = userEvent.setup()
    render(<DatePicker aria-label="Due" disabled />)
    const field = screen.getByRole('button', { name: /^Due/ })
    expect(field).toBeDisabled()
    await user.click(field)
    expect(screen.queryByRole('grid')).toBeNull()
  })

  it('marks an invalid field for assistive technology', () => {
    render(<DatePicker aria-label="Due" invalid />)
    const field = screen.getByRole('button', { name: /^Due/ })
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveAttribute('data-invalid')
  })

  it('names the field with its label and date', async () => {
    const user = userEvent.setup()
    render(
      <>
        <DatePicker aria-label="Due" defaultValue={dec15} locale="en-US" name="due" />
        <DatePicker aria-label="Start" />
        <span id="trip-label">Trip</span>
        <DatePicker aria-labelledby="trip-label" defaultValue={dec15} locale="en-US" />
      </>
    )
    // The label, then what the field shows: the visible text is always part of the name.
    const field = screen.getByRole('button', { name: 'Due Dec 15, 2026' })
    expect(field).toHaveAttribute('aria-haspopup', 'dialog')
    expect(field).toHaveAttribute('data-slot', 'date-picker-trigger')
    expect(field).not.toHaveAttribute('aria-label')
    expect(screen.getByRole('button', { name: 'Start Pick a date' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Trip Dec 15, 2026' })).toBeInTheDocument()
    expect(document.querySelector('input[name="due"]')).toHaveValue('2026-12-15')
    // The calendar's dialog takes the field's label.
    await user.click(field)
    expect(screen.getByRole('dialog', { name: 'Due' })).toBeInTheDocument()
  })

  it('starts a new range on the first press, whatever was chosen before', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <DatePicker
        aria-label="Trip"
        defaultValue={{ from: new Date(2026, 11, 1), to: new Date(2026, 11, 9) }}
        locale="en-US"
        mode="range"
        name="trip"
        onValueChange={onValueChange}
      />
    )
    const field = screen.getByRole('button', { name: /^Trip/ })
    await user.click(field)
    await user.click(day(/December 20, 2026/))
    expect(onValueChange).toHaveBeenLastCalledWith({ from: new Date(2026, 11, 20), to: undefined })
    await user.click(day(/December 25, 2026/))
    expect(field).toHaveTextContent('Dec 20 – 25, 2026')
    expect(document.querySelector('input[name="trip"]')).toHaveValue('2026-12-20/2026-12-25')

    // The popup unmounts after its exit transition, so both closes are awaited.
    await waitFor(() => expect(screen.queryByRole('grid')).toBeNull())

    // Opened again, it starts over once more, and the same day twice is a range of one day.
    await user.click(field)
    await user.click(day(/December 22, 2026/))
    await user.click(day(/December 22, 2026/))
    expect(onValueChange).toHaveBeenLastCalledWith({
      from: new Date(2026, 11, 22),
      to: new Date(2026, 11, 22),
    })
    await waitFor(() => expect(screen.queryByRole('grid')).toBeNull())
  })

  it('starts a new range for a caller that keeps only whole ranges', async () => {
    const user = userEvent.setup()
    function Trip() {
      const [range, setRange] = useState<DateRange | null>({
        from: new Date(2026, 11, 1),
        to: new Date(2026, 11, 9),
      })
      return (
        <DatePicker
          aria-label="Trip"
          locale="en-US"
          mode="range"
          onValueChange={next => next?.to && setRange(next)}
          value={range}
        />
      )
    }
    render(<Trip />)
    const field = screen.getByRole('button', { name: /^Trip/ })
    await user.click(field)
    await user.click(day(/December 20, 2026/))
    await user.click(day(/December 25, 2026/))
    expect(field).toHaveTextContent('Dec 20 – 25, 2026')
  })

  it('starts over after each range and each close when the caller controls open', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const picker = (open: boolean) => (
      <DatePicker
        aria-label="Trip"
        defaultValue={{ from: new Date(2026, 11, 1), to: new Date(2026, 11, 9) }}
        locale="en-US"
        mode="range"
        onValueChange={onValueChange}
        open={open}
      />
    )
    const { rerender } = render(picker(true))
    await user.click(day(/December 20, 2026/))
    await user.click(day(/December 25, 2026/))
    // Held open, the calendar shows the whole range, and the next press starts another.
    expect(day(/December 23, 2026/)).toHaveAccessibleName(/selected/)
    await user.click(day(/December 28, 2026/))
    expect(onValueChange).toHaveBeenLastCalledWith({ from: new Date(2026, 11, 28), to: undefined })

    rerender(picker(false))
    await waitFor(() => expect(screen.queryByRole('grid')).toBeNull())
    rerender(picker(true))
    await user.click(day(/December 15, 2026/))
    expect(onValueChange).toHaveBeenLastCalledWith({ from: dec15, to: undefined })
  })

  it('submits an empty value while no range is chosen', () => {
    render(<DatePicker aria-label="Trip" mode="range" name="trip" />)
    expect(document.querySelector('input[name="trip"]')).toHaveValue('')
  })
})
