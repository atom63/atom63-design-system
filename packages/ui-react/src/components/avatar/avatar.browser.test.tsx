import '@atom63/styles'
import '../../styles/index.css'

import { render } from '@testing-library/react'
import type { CSSProperties } from 'react'
import { expect, it } from 'vitest'

import { Avatar, AvatarFallback } from './avatar'

/** How far the initial sits from the middle of its frame, in px down the page. */
function offsetFromCentre(style?: CSSProperties): number {
  const { container, unmount } = render(
    <Avatar style={style}>
      <AvatarFallback style={{ fontSize: 16 }}>G</AvatarFallback>
    </Avatar>
  )
  const frame = container.querySelector('.a63-Avatar')
  const fallback = container.querySelector('.a63-Avatar-fallback')
  if (!frame || !fallback) throw new Error('No avatar')
  const text = document.createRange()
  text.selectNodeContents(fallback)
  const initial = text.getBoundingClientRect()
  const box = frame.getBoundingClientRect()
  unmount()
  return initial.top + initial.height / 2 - (box.top + box.height / 2)
}

it.each([18, 56, 96])('keeps the initial centred in a frame resized to %ipx', size => {
  // The same type at the avatar's own size is the reference: only the frame changes.
  expect(
    Math.abs(offsetFromCentre({ width: size, height: size }) - offsetFromCentre())
  ).toBeLessThan(1)
})
