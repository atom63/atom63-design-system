// The fit, measured in Chromium: jsdom has no layout.
import '@atom63/styles'
import '../../styles/index.css'

import { render } from '@testing-library/react'

import { Image } from '../../media/image'
import { MediaFrame } from './media-frame'

function mount(element: React.ReactElement, width = 600, height = 400) {
  const { container, unmount } = render(
    <div style={{ blockSize: height, containerType: 'size', inlineSize: width }}>{element}</div>
  )
  const frame = container.querySelector<HTMLElement>('[data-slot="media-frame"]')
  if (!frame) throw new Error('no frame')
  return { box: frame.getBoundingClientRect(), frame, unmount }
}

describe('MediaFrame', () => {
  it('has its size before the file has loaded', () => {
    const { box, unmount } = mount(
      <MediaFrame maxHeight="100cqh" ratio={0.8}>
        <video />
      </MediaFrame>
    )
    expect([box.width, box.height]).toEqual([320, 400])
    unmount()
  })

  it.each([
    { maxHeight: 400, ratio: 1.78, width: 300 },
    { maxHeight: 400, ratio: 0.56, width: 600 },
    { maxHeight: 150, ratio: 4, width: 900 },
    { maxHeight: 700, ratio: 0.25, width: 200 },
    { maxHeight: 333, ratio: 1, width: 333 },
  ])(
    'keeps the ratio within the width and the largest height ($ratio in $width by $maxHeight)',
    ({ maxHeight, ratio, width }) => {
      const { box, frame, unmount } = mount(
        <MediaFrame maxHeight={maxHeight} ratio={ratio} />,
        width
      )
      const place = frame.parentElement?.getBoundingClientRect()
      unmount()
      expect(box.width).toBeLessThanOrEqual(width + 0.1)
      expect(box.height).toBeLessThanOrEqual(maxHeight + 0.1)
      // One of the two limits is met: the box is as large as it can be.
      expect(Math.min(width - box.width, maxHeight - box.height)).toBeLessThan(0.5)
      expect(Math.abs(box.width / ratio - box.height)).toBeLessThan(0.5)
      expect(box.left + box.width / 2).toBeCloseTo((place?.left ?? 0) + width / 2, 0)
    }
  )

  it('does not widen a grid column that sizes to its content', () => {
    const { container } = render(
      <div style={{ display: 'grid', inlineSize: 300 }}>
        <MediaFrame maxHeight={400} ratio={1.5} />
      </div>
    )
    const frame = container.querySelector('[data-slot="media-frame"]')
    expect(frame?.getBoundingClientRect().width).toBe(300)
  })

  it('fills the box with the media and draws one edge', () => {
    const { box, frame, unmount } = mount(
      <MediaFrame maxHeight={200} ratio={2}>
        <Image alt="" aspectRatio="fill" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />
      </MediaFrame>
    )
    const image = frame.querySelector<HTMLElement>('[data-slot="image"]')
    if (!image) throw new Error('no image')
    expect(image.getBoundingClientRect().toJSON()).toEqual(box.toJSON())
    expect(getComputedStyle(image, '::after').content).toBe('none')
    expect(getComputedStyle(frame, '::after').outlineWidth).toBe('1px')
    unmount()
  })
})
