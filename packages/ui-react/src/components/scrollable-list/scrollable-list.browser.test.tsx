// Dragging and pressing with a real mouse: jsdom has no pointer capture, which is what moves a click.
import '@atom63/styles'
import '../../styles/index.css'

import { render } from '@testing-library/react'
import { commands, userEvent } from 'vitest/browser'

import { ScrollableList } from './scrollable-list'

declare module 'vitest/browser' {
  interface BrowserCommands {
    dragMouse: (from: [x: number, y: number], to: [x: number, y: number]) => Promise<void>
  }
}

function renderList(onClick: () => void) {
  const { container, getByRole } = render(
    <div style={{ width: 300 }}>
      <ScrollableList draggable showChevrons={false}>
        {Array.from({ length: 10 }, (_, index) => (
          // Tall, so its middle is clear of the scrollbar along the bottom.
          <button
            key={index}
            onClick={onClick}
            style={{ flex: 'none', height: 100, width: 100 }}
            type="button"
          >
            Item {index}
          </button>
        ))}
      </ScrollableList>
    </div>
  )
  const viewport = container.querySelector('[data-slot="scroll-area-viewport"]') as HTMLElement
  return { first: getByRole('button', { name: 'Item 1' }), viewport }
}

it('a press on a button inside a draggable list clicks it', async () => {
  const onClick = vi.fn()
  const { first } = renderList(onClick)
  await userEvent.click(first)
  expect(onClick).toHaveBeenCalledOnce()
})

it('a drag scrolls the list, past its edge too, and clicks nothing', async () => {
  const onClick = vi.fn()
  const { first, viewport } = renderList(onClick)
  const { height, left, top } = first.getBoundingClientRect()
  const y = top + height / 2
  // It ends below the list: the drag holds the pointer, so the list still hears the release.
  await commands.dragMouse([left + 90, y], [left + 10, y + 200])
  expect(viewport.scrollLeft).toBe(80)
  expect(viewport.dataset.dragging).toBe('')
  expect(onClick).not.toHaveBeenCalled()

  await userEvent.click(first)
  expect(onClick).toHaveBeenCalledOnce()
})
