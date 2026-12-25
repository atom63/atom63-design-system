// When the title collapses, measured in Chromium: jsdom has no layout and no IntersectionObserver.
import '@atom63/styles'
import '../../styles/index.css'

import { render, waitFor } from '@testing-library/react'

import { PageTitle } from './page-title'

describe('PageTitle in a scroller of its own', () => {
  it('collapses as the title passes under the bar, wherever the scroller sits on the page', async () => {
    const { container, getByTestId } = render(
      <div style={{ paddingTop: 200 }}>
        <div data-testid="scroller" style={{ height: 240, overflowY: 'auto' }}>
          <PageTitle title="Trips" />
          <div style={{ height: 800 }} />
        </div>
      </div>
    )
    const root = container.querySelector('[data-slot="page-title"]')
    const scroller = getByTestId('scroller')
    const heading = container.querySelector('h1')
    const bar = container.querySelector('[data-slot="page-title-bar"]')
    if (!heading || !bar) throw new Error('no title')
    expect(root).not.toHaveAttribute('data-collapsed')

    scroller.scrollTop =
      heading.getBoundingClientRect().bottom - bar.getBoundingClientRect().bottom + 1
    await waitFor(() => expect(root).toHaveAttribute('data-collapsed'))

    scroller.scrollTop = 0
    await waitFor(() => expect(root).not.toHaveAttribute('data-collapsed'))
  })
})
