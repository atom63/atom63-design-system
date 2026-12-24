import { buttonContract, buttonSizes } from '@atom63/ui-foundation'
import { fireEvent, render, screen } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { Button } from './button'

describe('Button', () => {
  it('renders its label', () => {
    render(<Button>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
  })

  it('applies data-variant and data-size', () => {
    render(
      <Button size="lg" variant="primary">
        Go
      </Button>
    )
    const el = screen.getByRole('button', { name: 'Go' })
    expect(el).toHaveAttribute('data-variant', 'primary')
    expect(el).toHaveAttribute('data-size', 'lg')
  })

  it('falls back to the contract defaults', () => {
    render(<Button>Default</Button>)
    const el = screen.getByRole('button', { name: 'Default' })
    expect(el).toHaveAttribute('data-variant', buttonContract.defaultVariant)
    expect(el).toHaveAttribute('data-size', buttonContract.defaultSize)
  })

  it('sets no edge by default and mirrors edge to data-edge', () => {
    const { rerender } = render(<Button variant="ghost">Presets</Button>)
    expect(screen.getByRole('button', { name: 'Presets' })).not.toHaveAttribute('data-edge')
    rerender(
      <Button edge="start" variant="ghost">
        Presets
      </Button>
    )
    expect(screen.getByRole('button', { name: 'Presets' })).toHaveAttribute('data-edge', 'start')
  })

  it('defaults to the neutral tone and takes muted', () => {
    const { rerender } = render(<Button variant="ghost">Share</Button>)
    expect(screen.getByRole('button', { name: 'Share' })).toHaveAttribute(
      'data-tone',
      buttonContract.defaultTone
    )
    rerender(
      <Button tone="muted" variant="ghost">
        Share
      </Button>
    )
    expect(screen.getByRole('button', { name: 'Share' })).toHaveAttribute('data-tone', 'muted')
  })

  it('marks loading state', () => {
    render(<Button loading>Busy</Button>)
    const el = screen.getByRole('button', { name: 'Busy' })
    expect(el).toHaveAttribute('data-loading', '')
    expect(el).toHaveAttribute('aria-busy', 'true')
    expect(el).toHaveAttribute('aria-disabled', 'true')
    expect(el).not.toBeDisabled()
  })

  it('keeps keyboard focus when it starts loading, and blocks activation', () => {
    const onClick = vi.fn()
    const onSubmit = vi.fn((event: Event) => event.preventDefault())
    const { rerender } = render(
      <form onSubmit={e => onSubmit(e.nativeEvent)}>
        <Button onClick={onClick} type="submit">
          Save
        </Button>
      </form>
    )
    const el = screen.getByRole('button', { name: 'Save' })
    el.focus()
    rerender(
      <form onSubmit={e => onSubmit(e.nativeEvent)}>
        <Button loading onClick={onClick} type="submit">
          Save
        </Button>
      </form>
    )
    expect(document.activeElement).toBe(el)
    fireEvent.click(el)
    expect(onClick).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('calls onClick and forwards its ref', () => {
    const onClick = vi.fn()
    const ref = createRef<HTMLButtonElement>()
    render(
      <Button onClick={onClick} ref={ref}>
        Go
      </Button>
    )
    fireEvent.click(screen.getByRole('button', { name: 'Go' }))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Go' }))
  })

  it('renders a link through render without button-only attributes', () => {
    const onClick = vi.fn()
    const { rerender } = render(
      // eslint-disable-next-line jsx-a11y/anchor-has-content -- Button fills the anchor
      <Button render={<a href="#next" />}>Next</Button>
    )
    const link = screen.getByRole('link', { name: 'Next' })
    expect(link).toHaveAttribute('data-slot', 'button')
    expect(link).not.toHaveAttribute('type')
    expect(link).not.toHaveAttribute('disabled')
    rerender(
      // eslint-disable-next-line jsx-a11y/anchor-has-content -- Button fills the anchor
      <Button disabled onClick={onClick} render={<a href="#next" />}>
        Next
      </Button>
    )
    expect(link).toHaveAttribute('aria-disabled', 'true')
    fireEvent.click(link)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('keeps the native disabled attribute for an explicitly disabled button', () => {
    render(<Button disabled>Off</Button>)
    expect(screen.getByRole('button', { name: 'Off' })).toBeDisabled()
  })

  it('wraps label text so a long label can truncate', () => {
    render(<Button>Einstellungen speichern</Button>)
    const text = screen.getByText('Einstellungen speichern')
    expect(text).toHaveAttribute('data-slot', 'button-text')
  })

  it('keeps interpolated text in one label span', () => {
    const name = '白模动画'
    const { container } = render(<Button>归到「{name}」</Button>)
    const texts = container.querySelectorAll('[data-slot="button-text"]')
    expect(texts).toHaveLength(1)
    expect(texts[0]).toHaveTextContent('归到「白模动画」')
  })

  it('keeps spaces inside a run and trims them next to an icon', () => {
    const { container } = render(
      <Button>
        <svg aria-hidden data-testid="icon" /> {'a'} · {'b'}{' '}
      </Button>
    )
    const texts = container.querySelectorAll('[data-slot="button-text"]')
    expect(texts).toHaveLength(1)
    expect(texts[0]?.textContent).toBe('a · b')
  })

  it('sets data-button on the root', () => {
    render(<Button>Go</Button>)
    expect(screen.getByRole('button', { name: 'Go' })).toHaveAttribute('data-button', '')
  })

  it('mirrors data-slot prop to data-trigger-slot', () => {
    render(<Button data-slot="dialog-trigger">Open</Button>)
    const el = screen.getByRole('button', { name: 'Open' })
    expect(el).toHaveAttribute('data-slot', 'button')
    expect(el).toHaveAttribute('data-trigger-slot', 'dialog-trigger')
  })

  it('does not set data-trigger-slot without a data-slot prop', () => {
    render(<Button>Go</Button>)
    expect(screen.getByRole('button', { name: 'Go' })).not.toHaveAttribute('data-trigger-slot')
  })

  it('keeps the label in the DOM while loading', () => {
    render(<Button loading>Busy</Button>)
    const el = screen.getByRole('button', { name: 'Busy' })
    expect(el.querySelector('[data-slot="button-label"]')).toBeTruthy()
    expect(el.querySelector('[data-slot="button-spinner"]')).toBeTruthy()
  })

  it('keeps round and dashed buttons fully round at every size', () => {
    const css = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), 'button.css'),
      'utf8'
    ).replace(/\/\*[\s\S]*?\*\//g, '')
    // The rules that set the radius have equal specificity, so the last match wins.
    const radiusRules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap(([, selector, body]) => {
      const value = body?.match(/--button-radius:\s*([^;]+);/)?.[1]
      return selector && value ? [{ selector: selector.trim(), value }] : []
    })
    for (const size of buttonSizes) {
      const { unmount } = render(
        <>
          <Button shape="round" size={size}>
            Round
          </Button>
          <Button size={size} variant="dashed">
            Dashed
          </Button>
        </>
      )
      for (const button of screen.getAllByRole('button')) {
        expect(
          radiusRules.findLast(rule => button.matches(rule.selector))?.value,
          `${button.textContent} ${size}`
        ).toBe('var(--radius-pill)')
      }
      unmount()
    }
  })

  it('defaults to the default shape and takes round', () => {
    const { rerender } = render(<Button>Go</Button>)
    expect(screen.getByRole('button', { name: 'Go' })).toHaveAttribute('data-shape', 'default')
    rerender(<Button shape="round">Go</Button>)
    expect(screen.getByRole('button', { name: 'Go' })).toHaveAttribute('data-shape', 'round')
  })

  it('adds a dot indicator to an aria-label and a count to visible text', () => {
    const { rerender } = render(<Button aria-label="Notifications" indicator />)
    expect(screen.getByRole('button', { name: 'Notifications, New' })).toBeInTheDocument()
    rerender(<Button indicator={4}>Inbox</Button>)
    expect(screen.getByRole('button', { name: 'Inbox, 4 new' })).toBeInTheDocument()
    render(<Button aria-label="Alerts" indicator={120} />)
    // The name uses the count as drawn, so the visible "99+" is part of it.
    expect(screen.getByRole('button', { name: 'Alerts, 99+ new' })).toBeInTheDocument()
    rerender(
      <Button aria-label="Mail" indicator={120} indicatorLabel="99+ unread">
        x
      </Button>
    )
    const button = screen.getByRole('button', { name: 'Mail, 99+ unread' })
    expect(button.querySelector('[data-slot="button-indicator"]')).toHaveTextContent('99+')
  })

  it('draws no indicator for false or a zero count', () => {
    const { container, rerender } = render(<Button indicator={0}>Inbox</Button>)
    expect(container.querySelector('[data-slot="button-indicator"]')).toBeNull()
    rerender(<Button indicator={false}>Inbox</Button>)
    expect(screen.getByRole('button', { name: 'Inbox' })).toBeInTheDocument()
  })

  describe('icon-only accessible name', () => {
    it('warns when an icon-size button has no name', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
      render(
        <Button size="icon-sm">
          <svg aria-hidden="true" />
        </Button>
      )
      expect(warn).toHaveBeenCalledTimes(1)
      expect(String(warn.mock.calls[0]?.[0])).toContain('size="icon-sm"')
      warn.mockRestore()
    })

    it('stays quiet with an aria-label, hidden text or a labelled size', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
      render(
        <>
          <Button aria-label="Close" size="icon">
            <svg aria-hidden="true" />
          </Button>
          <Button size="icon-xs">
            <svg aria-hidden="true" />
            <span className="sr-only">Delete</span>
          </Button>
          <Button size="sm">
            <svg aria-hidden="true" />
          </Button>
        </>
      )
      expect(warn).not.toHaveBeenCalled()
      warn.mockRestore()
    })

    it('still forwards the caller ref', () => {
      const ref = createRef<HTMLButtonElement>()
      render(
        <Button aria-label="Close" ref={ref} size="icon">
          <svg aria-hidden="true" />
        </Button>
      )
      expect(ref.current).toBeInstanceOf(HTMLButtonElement)
    })
  })
})
