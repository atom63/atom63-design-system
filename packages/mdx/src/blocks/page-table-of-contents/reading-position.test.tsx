import { act, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useActiveHeading, useScrollProgress } from './reading-position'

function Probe() {
  const { activeId, headings, setActiveId } = useActiveHeading()
  const progress = useScrollProgress()
  return (
    <output>
      <span data-testid="headings">{headings.map(heading => heading.id).join(',')}</span>
      <span data-testid="active">{activeId ?? 'none'}</span>
      <span data-testid="progress">{Math.round(progress)}</span>
      <button onClick={() => setActiveId('overview')} type="button">
        Jump
      </button>
    </output>
  )
}

/** jsdom has no layout, so give the scroll root a size and scroll position by hand. */
function sizeScrollRoot(root: HTMLElement, { scrollTop }: { scrollTop: number }) {
  Object.defineProperty(root, 'scrollHeight', { configurable: true, value: 1000 })
  Object.defineProperty(root, 'clientHeight', { configurable: true, value: 500 })
  root.scrollTop = scrollTop
}

describe('useActiveHeading and useScrollProgress', () => {
  it('lists the headings, follows the scroll and the heading in view', async () => {
    render(
      <>
        <main data-mdx-scroll-root>
          <article data-mdx-content>
            <h2>Overview</h2>
            <h3>Details</h3>
          </article>
        </main>
        <Probe />
      </>
    )

    await waitFor(() =>
      expect(screen.getByTestId('headings')).toHaveTextContent('overview,details')
    )
    // jsdom lays every heading out at top 0, above the active line, so the last one is current.
    await waitFor(() => expect(screen.getByTestId('active')).toHaveTextContent('details'))
    act(() => screen.getByRole('button', { name: 'Jump' }).click())
    expect(screen.getByTestId('active')).toHaveTextContent('overview')

    const root = document.querySelector<HTMLElement>('[data-mdx-scroll-root]')
    if (!root) throw new Error('no scroll root')
    sizeScrollRoot(root, { scrollTop: 250 })
    act(() => {
      root.dispatchEvent(new Event('scroll'))
    })
    await waitFor(() => expect(screen.getByTestId('progress')).toHaveTextContent('50'))

    // At the bottom, the last heading is the current one even if it never reached the line.
    sizeScrollRoot(root, { scrollTop: 500 })
    act(() => {
      root.dispatchEvent(new Event('scroll'))
    })
    await waitFor(() => expect(screen.getByTestId('active')).toHaveTextContent('details'))
    await waitFor(() => expect(screen.getByTestId('progress')).toHaveTextContent('100'))
  })

  it('reports nothing when the page has no scroll root', () => {
    render(<Probe />)
    expect(screen.getByTestId('headings')).toHaveTextContent('')
    expect(screen.getByTestId('active')).toHaveTextContent('none')
    expect(screen.getByTestId('progress')).toHaveTextContent('0')
  })
})
