import { render } from '@testing-library/react'
import { beforeAll, describe, expect, it } from 'vitest'

import { VideoThumbnail, isVideoSrc } from './video-thumbnail'

beforeAll(() => {
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
  window.IntersectionObserver ??= class {
    observe() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver
})

describe('VideoThumbnail', () => {
  it('takes the type from the path, ignoring a query or fragment', () => {
    const { container } = render(<VideoThumbnail src="/clip.webm?v=2#t=1" />)
    expect(container.querySelector('source')).toHaveAttribute('type', 'video/webm')
    expect(isVideoSrc('/clip.mov?token=a')).toBe(true)
    expect(isVideoSrc('/still.png?v=clip.mp4')).toBe(false)
  })

  it('draws only the poster for a still and fetches no video', () => {
    const { container } = render(
      <VideoThumbnail alt="Take 3" playback="still" poster="/take-3.jpg" src="/take-3.mp4" />
    )
    expect(container.querySelector('video')).toBeNull()
    expect(container.querySelector('[data-slot="image"]')).not.toBeNull()
  })

  it('waits for the pointer without preloading when it hovers and has a poster', () => {
    const { container } = render(
      <VideoThumbnail playback="hover" poster="/take-3.jpg" src="/take-3.mp4" />
    )
    const video = container.querySelector('video')
    expect(video).toHaveAttribute('poster', '/take-3.jpg')
    expect(video).toHaveAttribute('preload', 'none')
  })
})
