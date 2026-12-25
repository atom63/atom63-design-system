// The check's size against its parent's and a utility's, in Chromium: jsdom has no cascade layers.
import { render } from '@testing-library/react'

import { AnimatedCheck } from './animated-check'

it('takes its size from the text until a class or a parent sizes it', () => {
  const { container } = render(
    <div style={{ fontSize: 20 }}>
      <style>{'@layer components { .parent > svg { width: 12px } } .sized { width: 32px }'}</style>
      <AnimatedCheck />
      <AnimatedCheck className="sized" />
      <span className="parent">
        <AnimatedCheck />
      </span>
    </div>
  )
  const widths = [...container.querySelectorAll('svg')].map(svg => getComputedStyle(svg).width)
  expect(widths).toEqual(['20px', '32px', '12px'])
})
