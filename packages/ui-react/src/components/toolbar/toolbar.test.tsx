import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type * as React from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarLink, ToolbarSeparator } from './toolbar'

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

  it('shows and says that a tool is on', () => {
    render(
      <Toolbar aria-label="View">
        <ToolbarButton pressed>Icons</ToolbarButton>
        <ToolbarButton pressed={false}>List</ToolbarButton>
        <ToolbarButton>Share</ToolbarButton>
      </Toolbar>
    )
    const icons = screen.getByRole('button', { name: 'Icons', pressed: true })
    expect(icons).toHaveAttribute('data-pressed')
    expect(screen.getByRole('button', { name: 'List', pressed: false })).not.toHaveAttribute(
      'data-pressed'
    )
    expect(screen.getByRole('button', { name: 'Share' })).not.toHaveAttribute('aria-pressed')
  })

  it('walks links with the arrow keys, as real links that look like its buttons', async () => {
    const user = userEvent.setup()
    render(
      <Toolbar aria-label="Reading">
        <ToolbarLink href="/previous">Previous</ToolbarLink>
        <ToolbarButton>Contents</ToolbarButton>
        <ToolbarLink aria-label="Next" href="/next" size="icon-sm">
          <svg aria-hidden />
        </ToolbarLink>
      </Toolbar>
    )
    const previous = screen.getByRole('link', { name: 'Previous' })
    const next = screen.getByRole('link', { name: 'Next' })
    expect(previous.tagName).toBe('A')
    expect(previous).toHaveAttribute('href', '/previous')
    expect(previous).not.toHaveAttribute('type')
    expect(previous).not.toHaveAttribute('role')
    expect(previous).toHaveClass('a63-Button', 'a63-Toolbar-button')
    expect(previous).toHaveAttribute('data-variant', 'ghost')
    expect(previous).toHaveAttribute('data-tone', 'muted')
    expect(next).toHaveAttribute('data-size', 'icon-sm')

    await user.tab()
    expect(previous).toHaveFocus()
    expect(next).toHaveAttribute('tabindex', '-1')
    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(next).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(previous).toHaveFocus()
  })

  it('renders a router link through render, keeping its props, ref and click handler', async () => {
    const user = userEvent.setup()
    const navigate = vi.fn()
    const onClick = vi.fn()
    const ref = { current: null as HTMLAnchorElement | null }
    function RouterLink({
      children,
      onClick,
      to,
      ...props
    }: React.ComponentProps<'a'> & { to: string }) {
      return (
        <a
          {...props}
          href={to}
          onClick={event => {
            onClick?.(event)
            event.preventDefault()
            navigate(to)
          }}
        >
          {children}
        </a>
      )
    }
    render(
      <Toolbar aria-label="Reading">
        <ToolbarButton>Contents</ToolbarButton>
        <ToolbarLink onClick={onClick} ref={ref} render={<RouterLink to="/next" />}>
          Next
        </ToolbarLink>
      </Toolbar>
    )
    const next = screen.getByRole('link', { name: 'Next' })
    expect(next).toHaveAttribute('href', '/next')
    expect(next).toHaveClass('a63-Toolbar-button')
    expect(ref.current).toBe(next)
    await user.tab()
    await user.keyboard('{ArrowRight}{Enter}')
    expect(onClick).toHaveBeenCalledOnce()
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/next')
  })
})
