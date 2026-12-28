// A filled field on a Mac sidebar is clear glass, not the darkest thing there, measured in a browser.
import '@atom63/styles'
import '@atom63/styles/themes/macos'
import '../styles/index.css'

import { render } from '@testing-library/react'
import type { ReactElement } from 'react'

import { Input } from '../components/input'
import { SearchField } from '../components/search-field'
import { Sidebar, SidebarHeader, SidebarProvider } from '../components/sidebar'
import { Textarea } from '../components/textarea'
import { UIProvider } from '../.'

/** What a stack of fills paints, as sRGB lightness from 0 to 255. */
function painted(...fills: string[]): number {
  const canvas = document.createElement('canvas')
  canvas.width = 1
  canvas.height = 1
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) {
    throw new Error('No 2d context')
  }
  for (const fill of fills) {
    context.fillStyle = fill
    context.fillRect(0, 0, 1, 1)
  }
  const [red = 0, green = 0, blue = 0] = context.getImageData(0, 0, 1, 1).data
  return (red + green + blue) / 3
}

const fill = (element: Element) => getComputedStyle(element).backgroundColor

function box(container: HTMLElement, slot: string): HTMLElement {
  const element = container.querySelector<HTMLElement>(slot)
  if (!element) {
    throw new Error(`Nothing at ${slot}`)
  }
  return element
}

function renderSidebar(mode: 'dark' | 'light', children: ReactElement) {
  const { container } = render(
    <UIProvider mode={mode} theme="macos">
      <SidebarProvider>
        <Sidebar collapsible="none">
          <SidebarHeader>{children}</SidebarHeader>
        </Sidebar>
      </SidebarProvider>
    </UIProvider>
  )
  return { container, ground: fill(box(container, '.a63-Sidebar')) }
}

const fields = {
  Input: [<Input aria-label="Name" key="input" variant="filled" />, '.a63-Input'],
  SearchField: [
    <SearchField aria-label="Search" key="search" variant="filled" />,
    '.a63-SearchField',
  ],
  Textarea: [<Textarea aria-label="Note" key="textarea" variant="filled" />, '.a63-Textarea'],
} as const

describe.each(['light', 'dark'] as const)('on a macOS sidebar in %s mode', mode => {
  it.each(Object.entries(fields))('a filled %s is lighter than the sidebar', (_, [field, slot]) => {
    const { container, ground } = renderSidebar(mode, field)
    const element = box(container, slot)
    expect(painted(ground, fill(element))).toBeGreaterThan(painted(ground))
    expect(getComputedStyle(element).boxShadow).toContain('inset')
  })

  it('a page inside the sidebar gives its fields the grey well back', () => {
    const { container } = renderSidebar(
      mode,
      <div data-a63-ground="base">
        <SearchField aria-label="Search" variant="filled" />
        <div data-testid="well" style={{ backgroundColor: 'var(--a63-surface-muted)' }} />
      </div>
    )
    const element = box(container, '.a63-SearchField')
    expect(fill(element)).toBe(fill(box(container, '[data-testid="well"]')))
    expect(getComputedStyle(element).boxShadow).not.toContain('inset')
  })

  it('another theme inside the sidebar draws its own filled field', () => {
    const { container } = renderSidebar(
      mode,
      <div data-a63-theme="modern">
        <div data-a63-ground="sidebar">
          <SearchField aria-label="Search" variant="filled" />
        </div>
      </div>
    )
    expect(getComputedStyle(box(container, '.a63-SearchField')).boxShadow).not.toContain('inset')
  })

  it('an invalid filled field keeps its danger edge', () => {
    const { container } = renderSidebar(
      mode,
      <SearchField aria-label="Search" invalid variant="filled" />
    )
    expect(getComputedStyle(box(container, '.a63-SearchField')).borderTopWidth).toBe('1px')
  })
})

it('a macOS search field is a capsule', () => {
  const { container } = render(
    <UIProvider theme="macos">
      <SearchField aria-label="Search" />
    </UIProvider>
  )
  const element = box(container, '.a63-SearchField')
  expect(Number.parseFloat(getComputedStyle(element).borderTopLeftRadius)).toBeGreaterThanOrEqual(
    element.offsetHeight / 2
  )
})
