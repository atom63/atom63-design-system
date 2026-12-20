// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Page } from './page'

describe('Page', () => {
  it('renders the main landmark by default', () => {
    render(
      <Page className="custom" id="content">
        Content
      </Page>
    )

    const page = screen.getByRole('main')
    expect(page.tagName).toBe('MAIN')
    expect(page).toHaveAttribute('data-slot', 'page')
    expect(page).toHaveAttribute('id', 'content')
    expect(page).toHaveClass('a63-Page', 'min-h-full', 'custom')
    // page-layout.css pads a padded Page, its bottom and sides by the safe-area insets.
    expect(page).toHaveAttribute('data-padded')
    const css = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), './page-layout.css'),
      'utf8'
    )
    expect(css).toContain('var(--a63-safe-area-bottom)')
    expect(css).toContain('max(var(--a63-safe-area-left), var(--a63-safe-area-right))')
    expect(page).toHaveTextContent('Content')
  })

  it('renders the given element instead of main when render is set', () => {
    const { container } = render(
      <main>
        <Page noPadding render={<div />}>
          Content
        </Page>
      </main>
    )

    const page = container.querySelector('[data-slot="page"]')
    expect(page?.tagName).toBe('DIV')
    expect(page).toHaveClass('min-h-full')
    expect(page).not.toHaveClass('pt-8')
    expect(page?.className).not.toContain('safe-area')
    expect(screen.getAllByRole('main')).toHaveLength(1)
  })
})
