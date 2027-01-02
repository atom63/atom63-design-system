// How the caption wraps and where the actions sit, measured in Chromium: jsdom has no layout.
import '@atom63/styles'
import '../../styles/index.css'

import { mediaTileContract } from '@atom63/ui-foundation'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'

import { Button } from '../button'
import { MediaTile, type MediaTileProps } from './media-tile'

const LONG = 'A long post title that needs more than two or three lines on a phone, '.repeat(3)
const picture = <svg aria-hidden viewBox="0 0 40 40" />

function part(container: HTMLElement, slot: string): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>(`[data-slot="media-tile-${slot}"]`)]
}

function tile(props: Partial<MediaTileProps>, children?: ReactNode) {
  return (
    <MediaTile description="28176" label="Forest" media={picture} {...props} actions={children} />
  )
}

const cases = (['label', 'description'] as const).flatMap(slot =>
  mediaTileContract.sizes.map(size => [slot, size] as const)
)

describe('MediaTile caption', () => {
  it('gives the caption the lines it asks for, and one by default, at both sizes', () => {
    for (const [slot, size] of cases) {
      const prop = slot === 'label' ? 'labelLines' : 'descriptionLines'
      const { container, unmount } = render(
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 160px)' }}>
          {tile({ size })}
          {tile({ [slot]: LONG, size })}
          {tile({ [slot]: LONG, [prop]: 2, size })}
          {tile({ [slot]: LONG, [prop]: 3, size })}
          {tile({ [slot]: LONG.replaceAll(' ', ''), [prop]: 2, size })}
        </div>
      )
      const texts = part(container, slot)
      for (const [index, lines] of [1, 1, 2, 3, 2].entries()) {
        const line = Number.parseFloat(getComputedStyle(texts[index]).lineHeight)
        const { height } = texts[index].getBoundingClientRect()
        expect(height / line, `tile ${index}`).toBeCloseTo(lines, 1)
      }
      for (const text of texts.slice(1)) {
        const cut = text.scrollHeight > text.clientHeight || text.scrollWidth > text.clientWidth
        expect(cut, 'the rest is cut').toBe(true)
      }
      expect(texts[4].scrollWidth, 'a long word wraps').toBe(texts[4].clientWidth)
      unmount()
    }
  })

  it('draws a plain tile with no fill around its picture and caption', () => {
    for (const size of mediaTileContract.sizes) {
      const { container, unmount } = render(
        <div style={{ inlineSize: 180 }}>
          {tile({ defaultPressed: true, size, variant: 'plain' })}
        </div>
      )
      const root = container.querySelector<HTMLElement>('[data-slot="media-tile"]')
      if (!root) throw new Error('no tile')
      expect(getComputedStyle(root).backgroundColor).toBe('rgba(0, 0, 0, 0)')
      expect(getComputedStyle(root).outlineStyle).toBe('none')
      const [media] = part(container, 'media')
      expect(getComputedStyle(media, '::after').outlineStyle, 'the edge is on the picture').toBe(
        'solid'
      )
      const edge = root.getBoundingClientRect()
      const [label] = part(container, 'label')
      for (const box of [media, label].map(node => node.getBoundingClientRect())) {
        expect([box.left, box.right]).toEqual([edge.left, edge.right])
      }
      expect(label.getBoundingClientRect().top).toBeGreaterThan(
        media.getBoundingClientRect().bottom
      )
      unmount()
    }
  })

  it('shows no fill under a picture alone beside a taller tile', () => {
    const { container } = render(
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 180px)' }}>
        {tile({ caption: 'hidden' })}
        {tile({ variant: 'plain' })}
      </div>
    )
    const [alone, taller] = [
      ...container.querySelectorAll<HTMLElement>('[data-slot="media-tile"]'),
    ].map(node => node.getBoundingClientRect())
    expect(taller.height).toBeGreaterThan(alone.height)
    expect(alone.height).toBe(part(container, 'media')[0].getBoundingClientRect().height)
  })

  it('keeps pictures and actions level across a row with labels of different lengths', () => {
    const action = <Button aria-label="View" size="icon-xs" variant="ghost" />
    const { container } = render(
      <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(2, 180px)' }}>
        {tile({ label: LONG, labelLines: 2 }, action)}
        {tile({ labelLines: 2 }, action)}
      </div>
    )
    const boxes = (slot: string) => part(container, slot).map(el => el.getBoundingClientRect())
    const [media, otherMedia] = boxes('media')
    expect(otherMedia.top).toBe(media.top)
    expect(otherMedia.height).toBe(media.height)
    const [label, otherLabel] = boxes('label')
    expect(otherLabel.top).toBe(label.top)
    const [actions, otherActions] = boxes('actions')
    expect(otherActions.top).toBe(actions.top)
    const view = container.querySelector('[data-slot="button"]')?.getBoundingClientRect()
    expect(label.right).toBeLessThanOrEqual(view?.left ?? 0)
    const [button, otherButton] = boxes('button')
    expect(otherButton.height, 'the whole tile answers a press').toBe(button.height)
  })
})
