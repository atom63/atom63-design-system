import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { buildTocItems, PageTableOfContents } from './page-table-of-contents'

describe('buildTocItems', () => {
  it('generates unique ids when authored ids collide with generated slugs', () => {
    document.body.innerHTML = `
      <main>
        <h2 id="intro">Overview</h2>
        <h2>Intro</h2>
        <h3>Intro</h3>
      </main>
    `

    const headings = Array.from(document.querySelectorAll('h2, h3'))
    const items = buildTocItems(headings)

    expect(items.map(item => item.id)).toEqual(['intro', 'intro-2', 'intro-3'])
    expect(headings.map(heading => heading.id)).toEqual(['intro', 'intro-2', 'intro-3'])
    document.body.innerHTML = ''
  })
})

describe('PageTableOfContents', () => {
  it('opens the compact menu and closes it after selecting a heading', async () => {
    render(
      <>
        <main data-mdx-scroll-root>
          <article data-mdx-content>
            <h2>Overview</h2>
            <h3>Details</h3>
          </article>
        </main>
        <PageTableOfContents variant="menu" />
      </>
    )

    const trigger = await screen.findByRole('button', { name: 'Open on this page' })
    fireEvent.click(trigger)

    const overview = await screen.findByRole('menuitem', { name: 'Overview' })
    expect(overview).toHaveAttribute('href', '#overview')
    fireEvent.click(overview)

    await waitFor(() => {
      expect(screen.queryByRole('menuitem', { name: 'Overview' })).not.toBeInTheDocument()
    })
  })

  it('is one navigation landmark inside the page main', async () => {
    const { container } = render(
      <main data-mdx-scroll-root>
        <article data-mdx-content>
          <h1>Page</h1>
          <h2>Overview</h2>
        </article>
        <PageTableOfContents variant="rail" />
      </main>
    )

    expect(await screen.findByRole('navigation', { name: 'On this page' })).toBeInTheDocument()
    expect(screen.queryByRole('complementary')).toBeNull()
    const results = await axe(container, {
      rules: {
        region: { enabled: true },
        'landmark-complementary-is-top-level': { enabled: true },
      },
    })
    expect(results).toHaveNoViolations()
  })

  it('renders an embedded list and reports navigation', async () => {
    const onActiveLabelChange = vi.fn()
    const onNavigate = vi.fn()
    render(
      <>
        <main data-mdx-scroll-root>
          <article data-mdx-content>
            <h2>Overview</h2>
          </article>
        </main>
        <PageTableOfContents
          onActiveLabelChange={onActiveLabelChange}
          onNavigate={onNavigate}
          variant="embedded"
        />
      </>
    )

    fireEvent.click(await screen.findByRole('link', { name: 'Overview' }))
    expect(onNavigate).toHaveBeenCalledOnce()
    await waitFor(() => {
      expect(onActiveLabelChange).toHaveBeenLastCalledWith('Overview')
    })
  })

  it('marks the last heading once the reader reaches the bottom', async () => {
    const onActiveLabelChange = vi.fn()
    render(
      <>
        <main data-mdx-scroll-root>
          <article data-mdx-content>
            <h2>Overview</h2>
            <h2>Details</h2>
            <h2>Recap</h2>
          </article>
        </main>
        <PageTableOfContents onActiveLabelChange={onActiveLabelChange} variant="embedded" />
      </>
    )

    await screen.findByRole('link', { name: 'Recap' })
    const root = document.querySelector<HTMLElement>('[data-mdx-scroll-root]')
    if (!root) throw new Error('missing scroll root')

    // jsdom has no layout: every heading sits at top 0, so only the first one
    // would ever cross the active line. Give the root a scrollable height and
    // scroll it to the end.
    Object.defineProperty(root, 'scrollHeight', { configurable: true, value: 2000 })
    Object.defineProperty(root, 'clientHeight', { configurable: true, value: 800 })
    for (const [index, heading] of Array.from(root.querySelectorAll('h2')).entries()) {
      heading.getBoundingClientRect = () => ({ top: 400 + index * 400 }) as DOMRect
    }
    root.scrollTop = 1200
    fireEvent.scroll(root)

    await waitFor(() => {
      expect(onActiveLabelChange).toHaveBeenLastCalledWith('Recap')
    })
  })
})
