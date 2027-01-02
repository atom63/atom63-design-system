import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { MediaFrame } from './media-frame'

function frame(element: React.ReactElement) {
  const found = render(element).container.querySelector<HTMLElement>('[data-slot="media-frame"]')
  if (!found) throw new Error('no frame')
  return found
}

describe('MediaFrame', () => {
  it('passes the ratio and the largest height to its stylesheet', () => {
    const limited = frame(<MediaFrame maxHeight="70svh" ratio={0.8} style={{ order: 2 }} />)
    expect(limited.style.getPropertyValue('--media-frame-ratio')).toBe('0.8')
    expect(limited.style.getPropertyValue('--media-frame-max-height')).toBe('70svh')
    expect(limited).toHaveAttribute('data-limited')
    expect(limited.style.order).toBe('2')
  })

  it('reads a number as pixels, and has no limit without one', () => {
    expect(
      frame(<MediaFrame maxHeight={320} ratio={1} />).style.getPropertyValue(
        '--media-frame-max-height'
      )
    ).toBe('320px')
    expect(frame(<MediaFrame ratio={1} />)).not.toHaveAttribute('data-limited')
  })
})
