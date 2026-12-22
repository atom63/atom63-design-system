import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { VideoDialog } from './video-dialog'

const trigger = <button type="button">Play</button>
const sources = [{ src: '/reel.mp4' }]

describe('VideoDialog', () => {
  it('mounts the film only while open', () => {
    const { rerender } = render(
      <VideoDialog
        isOpen={false}
        onOpenChange={() => {}}
        trigger={trigger}
        videoSources={sources}
      />
    )
    expect(document.querySelector('.a63-VideoDialog-media')).toBeNull()
    rerender(
      <VideoDialog isOpen onOpenChange={() => {}} trigger={trigger} videoSources={sources} />
    )
    expect(document.querySelector('.a63-VideoDialog-media')).not.toBeNull()
  })

  it('names the player by its title', () => {
    render(
      <VideoDialog
        isOpen
        onOpenChange={() => {}}
        title="Reel"
        trigger={trigger}
        videoSources={sources}
      />
    )
    const player = screen.getByRole('dialog', { name: 'Reel' })
    expect(player).toHaveClass('a63-VideoDialog')
    expect(player).toHaveAttribute('data-slot', 'video-dialog')
  })
})
