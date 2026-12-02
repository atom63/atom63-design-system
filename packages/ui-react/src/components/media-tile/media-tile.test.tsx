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
})
