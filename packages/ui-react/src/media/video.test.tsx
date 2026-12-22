import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Video } from './video'

describe('Video', () => {
  it('types each source from its extension', () => {
    const { container } = render(<Video sources={[{ src: '/a.webm' }, { src: '/b.mov' }]} />)
    const types = [...container.querySelectorAll('source')].map(source => source.type)
    expect(types).toEqual(['video/webm', 'video/quicktime'])
  })

  it('plays a single file as a silent inline loop', () => {
    const { container } = render(<Video sources={[{ src: '/reel.mp4' }]} />)
    const video = container.querySelector('video')
    expect(video).toHaveClass('a63-Video')
    expect(video?.muted).toBe(true)
    expect(video).toHaveAttribute('loop')
    expect(video).toHaveAttribute('playsinline')
    expect(video?.querySelector('.a63-Video-fallback')).not.toBeNull()
  })
})
