// The box of a line and the light of a still placeholder, measured in a browser: jsdom lays nothing out.
import '@atom63/styles'
import '../../styles/index.css'

import { render } from '@testing-library/react'
import type * as React from 'react'

import { Item, ItemContent, ItemDescription, ItemTitle } from '../item'
import { Skeleton } from './skeleton'

const height = (element: Element | null) => element?.getBoundingClientRect().height ?? 0

describe('Skeleton', () => {
  it.each(['12px/1.5', '14px/20px', '16px/1.4375', '24px/1.15'])(
    'draws a line as tall as a line of %s type',
    font => {
      const { container } = render(
        <div style={{ font: `${font} sans-serif` }}>
          <p style={{ margin: 0 }}>Ag</p>
          <p style={{ margin: 0 }}>
            <Skeleton shape="line" />
          </p>
        </div>
      )
      const [words, line] = container.querySelectorAll('p')
      expect(height(words ?? null)).toBeGreaterThan(0)
      expect(height(line ?? null)).toBeCloseTo(height(words ?? null), 1)
    }
  )

  it('keeps an Item as tall as it is once its words arrive', () => {
    const row = (title: React.ReactNode, description: React.ReactNode) => (
      <Item>
        <ItemContent>
          <ItemTitle>{title}</ItemTitle>
          <ItemDescription>{description}</ItemDescription>
        </ItemContent>
      </Item>
    )
    const { container, rerender } = render(
      row(
        <Skeleton shape="line" style={{ width: 96 }} />,
        <Skeleton shape="line" style={{ width: 128 }} />
      )
    )
    const loading = height(container.firstElementChild)
    rerender(row('Ines Duarte', 'Coming, and bringing dessert'))
    expect(loading).toBeCloseTo(height(container.firstElementChild), 1)
  })

  it.each([
    [undefined, 1],
    ['60%', 0.6],
  ])('takes its share of the row in a title, with a width of %s', (width, share) => {
    const { container } = render(
      <div style={{ width: 400 }}>
        <Item>
          <ItemContent>
            <ItemTitle>
              <Skeleton shape="line" style={{ width }} />
            </ItemTitle>
          </ItemContent>
        </Item>
      </div>
    )
    const inlineSize = (slot: string) =>
      container.querySelector(`[data-slot="${slot}"]`)?.getBoundingClientRect().width ?? 0
    expect(inlineSize('item-content')).toBeGreaterThan(300)
    expect(inlineSize('skeleton')).toBeCloseTo(inlineSize('item-content') * share, 0)
  })

  it('draws no light when it is not animated', () => {
    const { container } = render(
      <>
        <Skeleton />
        <Skeleton animated={false} />
      </>
    )
    const [moving, still] = [...container.querySelectorAll('[data-slot="skeleton"]')].map(
      element => getComputedStyle(element, '::after').content
    )
    expect(moving).not.toBe('none')
    expect(still).toBe('none')
  })
})
