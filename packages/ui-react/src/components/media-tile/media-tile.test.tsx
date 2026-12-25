import { mediaTileContract } from '@atom63/ui-foundation'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { MediaTile } from './media-tile'

describe('MediaTile', () => {
  it('renders a toggle named by its label, at the default size', () => {
    const { container } = render(<MediaTile label="Forest" media={<span />} />)
    expect(container.querySelector('[data-slot="media-tile"]')).toHaveAttribute(
      'data-size',
      mediaTileContract.defaultSize
    )
    expect(screen.getByRole('button', { name: 'Forest' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('reports presses and shows the pressed state', () => {
    const onPressedChange = vi.fn()
    const { rerender } = render(
      <MediaTile
        label="Forest"
        media={<span />}
        onPressedChange={onPressedChange}
        pressed={false}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: 'Forest' }))
    expect(onPressedChange).toHaveBeenCalledWith(true)
    rerender(
      <MediaTile label="Forest" media={<span />} onPressedChange={onPressedChange} pressed />
    )
    expect(screen.getByRole('button', { name: 'Forest' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('keeps its actions outside the toggle and sets the aspect ratio', () => {
    const { container } = render(
      <MediaTile
        actions={<button type="button">View</button>}
        aspectRatio="3 / 4"
        description="28176"
        label="Poster"
        media={<span />}
      />
    )
    const toggle = screen.getByRole('button', { name: /Poster/ })
    expect(toggle).not.toContainElement(screen.getByRole('button', { name: 'View' }))
    expect(container.querySelector('[data-slot="media-tile"]')).toHaveStyle({
      '--media-tile-aspect': '3 / 4',
    })
  })

  it('draws a decorative check and a corner outside the toggle', () => {
    const { container } = render(
      <MediaTile
        corner={<button type="button">More</button>}
        indicator="check"
        label="Take 3"
        media={<span />}
        pressed
      />
    )
    const toggle = screen.getByRole('button', { name: 'Take 3' })
    const check = container.querySelector('[data-slot="media-tile-check"]')
    expect(check).toHaveAttribute('aria-hidden')
    expect(toggle).toContainElement(check as HTMLElement)
    expect(toggle).not.toContainElement(screen.getByRole('button', { name: 'More' }))
  })

  it('draws no check by default and marks muted and accent tiles', () => {
    const { container, rerender } = render(<MediaTile label="Take 3" media={<span />} />)
    const root = container.querySelector('[data-slot="media-tile"]')
    expect(container.querySelector('[data-slot="media-tile-check"]')).toBeNull()
    expect(root).not.toHaveAttribute('data-tone')
    expect(root).not.toHaveAttribute('data-muted')
    rerender(<MediaTile label="Take 3" media={<span />} muted tone="accent" />)
    expect(root).toHaveAttribute('data-tone', 'accent')
    expect(root).toHaveAttribute('data-muted')
    expect(screen.getByRole('button', { name: 'Take 3' })).not.toBeDisabled()
  })

  it('keeps the label as its name with the caption hidden', () => {
    const { container, rerender } = render(<MediaTile label="Frame 3" media={<span />} />)
    const root = container.querySelector('[data-slot="media-tile"]')
    expect(root).not.toHaveAttribute('data-caption')
    rerender(<MediaTile caption="hidden" label="Frame 3" media={<span />} />)
    expect(root).toHaveAttribute('data-caption', 'hidden')
    expect(screen.getByRole('button', { name: 'Frame 3' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('is a plain action button with onActivate', () => {
    const onActivate = vi.fn()
    render(<MediaTile label="Forest" media={<span />} onActivate={onActivate} />)
    const button = screen.getByRole('button', { name: 'Forest' })
    expect(button).not.toHaveAttribute('aria-pressed')
    expect(button).toHaveAttribute('type', 'button')
    fireEvent.click(button)
    expect(onActivate).toHaveBeenCalledTimes(1)
  })

  it('reports no presses while disabled', () => {
    const onPressedChange = vi.fn()
    render(
      <MediaTile
        disabled
        label="Forest"
        media={<span />}
        onPressedChange={onPressedChange}
        pressed={false}
      />
    )
    const tile = screen.getByRole('button', { name: 'Forest' })
    fireEvent.click(tile)
    expect(onPressedChange).not.toHaveBeenCalled()
    expect(tile).toBeDisabled()
  })
})
