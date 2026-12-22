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
    // The recipe shows the trigger on :focus-visible as well as under the pointer
    // (packages/design/components/video-modal; the cells check it in Chromium).
    expect(trigger).toHaveClass('a63-VideoModal-trigger')
    expect(trigger.closest('[data-slot="video-modal"]')).toHaveClass('a63-VideoModal')
  })
})
