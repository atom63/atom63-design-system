// Which scrollbars show, measured in Chromium: jsdom matches no :hover.
import '@atom63/styles'
import '../../styles/index.css'

import { render } from '@testing-library/react'
import { userEvent } from 'vitest/browser'

import { ScrollArea } from './scroll-area'

it('hovering an area shows its own scrollbar, not those of the areas inside it', async () => {
  const { getByTestId } = render(
    <ScrollArea className="outer" showScrollbarOnHover style={{ height: 200, width: 200 }}>
      <p data-testid="text">Outer</p>
      <ScrollArea className="inner" showScrollbarOnHover style={{ height: 80, width: 200 }}>
        <div data-testid="inner-content" style={{ height: 400 }} />
      </ScrollArea>
      <div style={{ height: 400 }} />
    </ScrollArea>
  )
  const opacity = (area: string) => {
    const bar = document.querySelector(`.${area} > .a63-ScrollArea-scrollbar`)
    if (!bar) throw new Error(`no scrollbar in ${area}`)
    return getComputedStyle(bar).opacity
  }
  // Start inside the inner area, so its bar has to fade out again.
  await userEvent.hover(getByTestId('inner-content'))
  await expect.poll(() => opacity('inner')).toBe('1')
  await userEvent.hover(getByTestId('text'))
  await expect.poll(() => opacity('outer')).toBe('1')
  await expect.poll(() => opacity('inner')).toBe('0')
})
