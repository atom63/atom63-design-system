// Where a row's action sits, measured in Chromium: jsdom has no layout.
import '@atom63/styles'
import '../../styles/index.css'

import { themes } from '@atom63/ui-foundation'
import { render } from '@testing-library/react'
import type * as React from 'react'
import { page, userEvent } from 'vitest/browser'

import { UIProvider } from '../../provider'
import { Card } from '../card'
import {
  Sidebar,
  SidebarContent,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
} from './sidebar'

describe('SidebarMenuAction', () => {
  it.each(['sm', 'md', 'lg'] as const)(
    'stays centred on its %s row while the sub-list is open',
    size => {
      const { getByRole } = render(
        <SidebarProvider>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size={size}>Trips</SidebarMenuButton>
              <SidebarMenuAction aria-label="Add a trip">+</SidebarMenuAction>
              <SidebarMenuSub>
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton href="#kyoto">Kyoto</SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarProvider>
      )
      const centre = (name: string) => {
        const box = getByRole('button', { name }).getBoundingClientRect()
        return box.top + box.height / 2
      }
      expect(centre('Add a trip')).toBeCloseTo(centre('Trips'), 0)
    }
  )
})

describe('SidebarInset scroll', () => {
  const WINDOW = { width: 1024, height: 600 }
  beforeEach(() => page.viewport(WINDOW.width, WINDOW.height))
  afterEach(() => page.viewport(414, 896))

  const shell = (
    scroll?: 'document' | 'region',
    sidebar?: Partial<React.ComponentProps<typeof Sidebar>>
  ) => (
    <SidebarProvider>
      <Sidebar variant="inset" {...sidebar}>
        <SidebarContent>
          <div style={{ height: 1500 }} />
        </SidebarContent>
      </Sidebar>
      <SidebarInset scroll={scroll}>
        <div style={{ flex: 'none', height: 2000 }}>Sixty lines of text</div>
      </SidebarInset>
    </SidebarProvider>
  )
  const pageScroll = () => {
    const root = document.documentElement
    return root.scrollHeight - root.clientHeight
  }

  it('scrolls the content inside a window-height panel and leaves the page still', async () => {
    const cases = [
      ['inset', 'offcanvas', 584],
      ['inset', 'none', 584],
      ['floating', 'none', 600],
      ['sidebar', 'none', 600],
      ['sidebar', 'icon', 600],
    ] as const
    for (const [variant, collapsible, height] of cases) {
      const { getByRole, unmount } = render(shell('region', { collapsible, variant }))
      const main = getByRole('main')
      expect(pageScroll(), `${variant}, ${collapsible}`).toBe(0)
      expect(main.getBoundingClientRect().height).toBe(height)
      expect(main.scrollHeight).toBeGreaterThan(main.clientHeight)
      main.focus()
      expect(main).toHaveFocus()
      // WebKit drops a key that comes before it knows the new panel scrolls, so press it again until it does.
      await vi.waitFor(async () => {
        await userEvent.keyboard('{End}')
        expect(main.scrollTop).toBeGreaterThan(0)
      })
      unmount()
    }
  })

  it('keeps the height of its content, and lets a child fill the panel', () => {
    const { getByTestId, getByRole, rerender } = render(
      <SidebarProvider>
        <SidebarInset scroll="region">
          <header data-testid="header" style={{ height: 64 }} />
          <Card data-testid="card">
            <div style={{ height: 1500 }} />
          </Card>
        </SidebarInset>
      </SidebarProvider>
    )
    expect(getByTestId('header').offsetHeight).toBe(64)
    expect(getByTestId('card').offsetHeight).toBeGreaterThanOrEqual(1500)
    expect(getByRole('main').scrollHeight).toBeGreaterThan(1500)
    rerender(
      <SidebarProvider>
        <SidebarInset scroll="region">
          <header style={{ height: 64 }} />
          <div data-testid="fill" style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
            <div style={{ height: 1500 }} />
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
    expect(getByTestId('fill').offsetHeight).toBe(600 - 64)
    expect(getByRole('main').scrollHeight).toBe(600)
  })

  it('renders outside a provider', () => {
    expect(render(<SidebarInset>Text</SidebarInset>).getByRole('main')).toHaveTextContent('Text')
  })

  it('scrolls the page on a phone and without the option', async () => {
    const { getByRole, rerender } = render(shell())
    const main = getByRole('main')
    expect(pageScroll()).toBeGreaterThan(1000)
    expect(main).not.toHaveAttribute('tabindex')
    expect(getComputedStyle(main).borderTopWidth).toBe('0px')
    await page.viewport(390, 800)
    rerender(shell('region'))
    await vi.waitFor(() => expect(main).not.toHaveAttribute('tabindex'))
    expect(pageScroll()).toBeGreaterThan(1000)
    expect(main.scrollHeight).toBe(main.clientHeight)
  })

  it('keeps to the height the caller gives the provider', () => {
    const { getByRole } = render(
      <SidebarProvider style={{ height: 300 }}>
        <Sidebar collapsible="none" variant="inset" />
        <SidebarInset scroll="region">
          <div style={{ flex: 'none', height: 2000 }} />
        </SidebarInset>
      </SidebarProvider>
    )
    expect(getByRole('main').getBoundingClientRect().height).toBe(284)
  })

  it('draws one edge around the scrolling panel in every theme and mode', () => {
    const looks = themes.flatMap(theme =>
      (['light', 'dark'] as const).map(mode => ({ mode, theme }))
    )
    for (const { mode, theme } of looks) {
      const { getByRole, unmount } = render(
        <UIProvider mode={mode} theme={theme}>
          {shell('region')}
        </UIProvider>
      )
      const { borderTopColor, borderTopWidth, boxShadow } = getComputedStyle(getByRole('main'))
      const border = borderTopWidth !== '0px' && !/, 0\)|\/ 0\)|transparent/.test(borderTopColor)
      const shadow = boxShadow
        .split(/,(?![^(]*\))/)
        .some(layer => layer.trim() !== 'none' && !/rgba\(0, 0, 0, 0\)/.test(layer))
      expect([border, shadow].filter(Boolean), `${theme} ${mode}`).toHaveLength(1)
      unmount()
    }
  })
})
