import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { VideoModal } from './video-modal'

describe('VideoModal trigger', () => {
  it('renders one named button with no interactive element inside it', () => {
    render(<VideoModal title="Reel" />)
    const trigger = screen.getByRole('button', { name: 'Watch full reel' })
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(trigger.querySelector('button, a, [tabindex]')).toBeNull()
  })

  it('shows the trigger to a keyboard user, not only on hover', () => {
    render(<VideoModal title="Reel" />)
    const trigger = screen.getByRole('button', { name: 'Watch full reel' })
    expect(trigger.className).toContain('focus-visible:opacity-100')
    expect(trigger.className).toContain('focus-visible:outline-2')
  })
})
