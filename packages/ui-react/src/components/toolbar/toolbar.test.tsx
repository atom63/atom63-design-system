import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from './toolbar'

function Formatting({ disabled, onBold }: { disabled?: boolean; onBold?: () => void }) {
  return (
    <Toolbar aria-label="Formatting" disabled={disabled}>
      <ToolbarGroup aria-label="Style">
        <ToolbarButton onClick={onBold}>Bold</ToolbarButton>
        <ToolbarButton>Italic</ToolbarButton>
      </ToolbarGroup>
      <ToolbarSeparator />
      <ToolbarButton>Link</ToolbarButton>
    </Toolbar>
  )
}

describe('Toolbar', () => {
  it('exposes the toolbar role, name and orientation', () => {
    render(<Formatting />)
    const toolbar = screen.getByRole('toolbar', { name: 'Formatting' })
    expect(toolbar).toHaveAttribute('aria-orientation', 'horizontal')
    expect(toolbar).toHaveAttribute('data-slot', 'toolbar')
  })

  it('is one tab stop', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Formatting />
        <button type="button">After</button>
      </>
    )
    await user.tab()
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()
  })

  it('moves focus with the arrow keys, wrapping at the ends', async () => {
    const user = userEvent.setup()
    render(<Formatting />)
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: 'Italic' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: 'Link' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('button', { name: 'Bold' })).toHaveFocus()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('button', { name: 'Link' })).toHaveFocus()
  })

  it('disables every control when the toolbar is disabled', async () => {
    const user = userEvent.setup()
    const onBold = vi.fn()
    render(<Formatting disabled onBold={onBold} />)
    const bold = screen.getByRole('button', { name: 'Bold' })
    expect(bold).toHaveAttribute('aria-disabled', 'true')
    await user.click(bold)
    expect(onBold).not.toHaveBeenCalled()
  })

  it('draws its buttons as muted ghost Buttons', () => {
    render(<Formatting />)
    const bold = screen.getByRole('button', { name: 'Bold' })
    expect(bold).toHaveClass('a63-Button', 'a63-Toolbar-button')
    expect(bold).toHaveAttribute('data-variant', 'ghost')
    expect(bold).toHaveAttribute('data-tone', 'muted')
  })
})
