// Where the parts of a window land, which jsdom does not lay out.
import '@atom63/styles'
import '../../styles/index.css'
import '../styles.css'

import { cleanup, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'

import { Toolbar, ToolbarButton, ToolbarGroup } from '../../components/toolbar'
import { UIProvider } from '../../provider'

import {
  Window,
  WindowBody,
  WindowSidebar,
  WindowTitleBar,
  type WindowTitleBarProps,
} from './window'

const noop = () => {}

function boxes(os: 'macos' | 'windows') {
  render(
    <UIProvider os={os}>
      <Window style={{ height: 300, width: 600 }}>
        <WindowTitleBar
          data-testid="bar"
          onClose={noop}
          onMinimize={noop}
          title="Files"
          variant="toolbar"
        />
        <WindowSidebar data-testid="sidebar" style={{ width: 200 }}>
          <div style={{ height: 1000 }}>Places</div>
        </WindowSidebar>
        <WindowBody data-testid="body">Body</WindowBody>
      </Window>
    </UIProvider>
  )
  const box = (element: HTMLElement) => element.getBoundingClientRect()
  return {
    bar: box(screen.getByTestId('bar')),
    body: box(screen.getByTestId('body')),
    close: box(screen.getByRole('button', { name: 'Close' })),
    places: box(screen.getByText('Places')),
    sidebar: box(screen.getByTestId('sidebar')),
    title: box(screen.getByText('Files')),
    window: box(screen.getByRole('region', { name: 'Files' })),
  }
}

describe('a window with a sidebar', () => {
  it('runs the sidebar the height of the window on macOS', () => {
    const { bar, body, close, places, sidebar, title, window } = boxes('macos')
    expect(sidebar.top).toBeLessThanOrEqual(window.top + 1)
    expect(sidebar.bottom).toBeGreaterThanOrEqual(window.bottom - 1)
    // The lights are over the sidebar, its content starts under them, and the title starts with the body.
    expect(close.right).toBeLessThan(sidebar.right)
    expect(places.top).toBeCloseTo(bar.bottom, 0)
    expect(body.left).toBeCloseTo(sidebar.right, 0)
    expect(title.left).toBeGreaterThanOrEqual(body.left)
    // The press lands on the light, not on the sidebar behind the bar.
    const hit = document.elementFromPoint(close.x + close.width / 2, close.y + close.height / 2)
    expect(hit?.closest('button')).toBe(screen.getByRole('button', { name: 'Close' }))
  })

  it.each(['light', 'dark'] as const)(
    'parts the sidebar from the body with the line that runs under the toolbar on macOS, %s',
    mode => {
      render(
        <UIProvider mode={mode} os="macos" theme="macos">
          <Window style={{ height: 300, width: 600 }}>
            <WindowTitleBar
              data-testid="bar"
              onClose={noop}
              sidebarTool={<span data-testid="tool">Hide</span>}
              title="Files"
              variant="toolbar"
            />
            <WindowSidebar data-testid="sidebar" style={{ width: 200 }}>
              <div data-testid="places">Places</div>
            </WindowSidebar>
            <WindowBody data-testid="body">Body</WindowBody>
          </Window>
        </UIProvider>
      )
      const sidebar = getComputedStyle(screen.getByTestId('sidebar'))
      const body = getComputedStyle(screen.getByTestId('body'))
      expect(sidebar.borderInlineEndWidth).toBe('1px')
      expect(sidebar.borderInlineEndWidth).toBe(body.borderBlockStartWidth)
      expect(sidebar.borderInlineEndColor).toBe(body.borderBlockStartColor)
      // Both lie on the window's surface, so a see-through line has one colour down and across.
      expect(sidebar.backgroundClip).toBe('padding-box')
      // The sidebar's tool keeps its distance from the line, not from the body behind it.
      const places = screen.getByTestId('places').getBoundingClientRect()
      const tool = screen.getByTestId('tool').getBoundingClientRect()
      expect(places.right - tool.right).toBeCloseTo(8, 0)
    }
  )

  it('keeps the sidebar under the title bar on Windows', () => {
    const { bar, body, close, places, sidebar, title, window } = boxes('windows')
    expect(sidebar.top).toBeCloseTo(bar.bottom, 0)
    // Under the line that runs from one side of the window to the other.
    expect(places.top).toBeCloseTo(sidebar.top + 1, 0)
    expect(sidebar.bottom).toBeGreaterThanOrEqual(window.bottom - 1)
    expect(title.left).toBeLessThan(sidebar.right)
    expect(close.right).toBeGreaterThan(body.right - 2)
  })

  const box = (element: HTMLElement) => element.getBoundingClientRect()

  function macWindow(sidebar: React.CSSProperties, bar: Partial<WindowTitleBarProps> = {}) {
    render(
      <UIProvider os="macos">
        <Window style={{ height: 300, width: 600 }}>
          <WindowTitleBar
            onClose={noop}
            onMinimize={noop}
            title="Files"
            variant="toolbar"
            {...bar}
          />
          <WindowSidebar style={sidebar}>Places</WindowSidebar>
          <WindowBody data-testid="body">Body</WindowBody>
        </Window>
      </UIProvider>
    )
    return {
      body: box(screen.getByTestId('body')),
      lights: box(screen.getByRole('button', { name: 'Minimize' })),
      title: box(screen.getByText('Files')),
      window: box(screen.getByRole('region', { name: 'Files' })),
    }
  }

  it('gives a hidden sidebar’s room to the body, and keeps the title clear of the lights', () => {
    const { body, lights, title, window } = macWindow({ display: 'none' })
    expect(body.left - window.left).toBeLessThanOrEqual(1)
    expect(title.left).toBeGreaterThan(lights.right)
  })

  it('starts the body at a sidebar narrower than the lights', () => {
    const { body, lights, title, window } = macWindow({ width: 48 })
    expect(Math.abs(body.left - window.left - 48)).toBeLessThanOrEqual(1)
    expect(title.left).toBeGreaterThan(lights.right)
  })

  describe('the sidebar’s own tool', () => {
    const press = vi.fn()
    function Files({
      hidden,
      os,
      width,
    }: {
      hidden?: boolean
      os: 'macos' | 'windows'
      width?: number
    }) {
      const [open, setOpen] = useState(true)
      return (
        <UIProvider os={os}>
          <Window style={{ height: 300, width: 600 }}>
            <WindowTitleBar
              leading={<button type="button">Back</button>}
              onClose={noop}
              onMinimize={noop}
              onPointerDown={press}
              sidebarTool={
                <button onClick={() => setOpen(!open)} type="button">
                  Sidebar
                </button>
              }
              title="Files"
              variant="toolbar"
            />
            {open && (
              <WindowSidebar style={{ display: hidden ? 'none' : undefined, width: width ?? 200 }}>
                Places
              </WindowSidebar>
            )}
            <WindowBody data-testid="body">Body</WindowBody>
          </Window>
        </UIProvider>
      )
    }
    const parts = () => ({
      back: box(screen.getByRole('button', { name: 'Back' })),
      body: box(screen.getByTestId('body')),
      minimize: box(screen.getByRole('button', { name: 'Minimize' })),
      tool: box(screen.getByRole('button', { name: 'Sidebar' })),
    })

    it('sits at the end of an open sidebar, and before the other tools once it is closed', async () => {
      render(<Files os="macos" />)
      const open = parts()
      // 8px to the sidebar's hairline, which is 1px itself.
      expect(open.body.left - open.tool.right).toBeCloseTo(9, 0)
      expect(open.tool.left).toBeGreaterThan(open.minimize.right)

      const tool = screen.getByRole('button', { name: 'Sidebar' })
      await userEvent.click(tool)
      expect(screen.queryByText('Places')).toBeNull()
      expect(document.activeElement).toBe(tool)
      expect(press).not.toHaveBeenCalled()

      const closed = parts()
      expect(closed.tool.left).toBeGreaterThan(closed.minimize.right)
      expect(closed.back.left).toBeGreaterThan(closed.tool.right)
    })

    it.each([{ hidden: true }, { width: 60 }])(
      'never covers the lights or the other tools (%o)',
      props => {
        render(<Files os="macos" {...props} />)
        const { back, minimize, tool } = parts()
        expect(tool.left).toBeGreaterThan(minimize.right)
        expect(back.left).toBeGreaterThan(tool.right)
      }
    )

    it('is the first tool where the sidebar sits under the bar', () => {
      render(<Files os="windows" />)
      const { back, body, tool } = parts()
      expect(tool.left).toBeLessThan(body.left)
      expect(back.left - tool.right).toBeGreaterThan(0)
      expect(back.left - tool.right).toBeLessThan(20)
    })
  })

  it('keeps the actions of a plain title bar at the end of the window', () => {
    const { window } = macWindow(
      { width: 200 },
      { children: <button type="button">Share</button>, variant: 'title' }
    )
    expect(window.right - box(screen.getByRole('button', { name: 'Share' })).right).toBeLessThan(20)
  })
})

describe('the grounds and lines of a window', () => {
  const THEMES = ['modern', 'aqua', 'macos', 'windows', 'retro', 'terminal'] as const
  const CASES = THEMES.flatMap(theme =>
    (['light', 'dark'] as const).flatMap(mode =>
      (['macos', 'windows'] as const).map(os => ({ mode, os, theme }))
    )
  )
  const CLEAR = 'rgba(0, 0, 0, 0)'

  function parts(
    { mode, os, theme }: (typeof CASES)[number],
    options: { isActive?: boolean; variant?: WindowTitleBarProps['variant'] } = {}
  ) {
    render(
      <UIProvider mode={mode} os={os} theme={theme}>
        <Window active={options.isActive ?? true} style={{ height: 300, width: 600 }}>
          <WindowTitleBar
            data-testid="bar"
            onClose={noop}
            title="Files"
            variant={options.variant ?? 'title'}
          />
          <WindowSidebar data-testid="sidebar">Places</WindowSidebar>
          <WindowBody data-testid="body">Body</WindowBody>
        </Window>
        <span data-testid="line" style={{ color: 'var(--a63-border-subtle)' }} />
        <span data-testid="document" style={{ color: 'var(--a63-surface-document)' }} />
        <span data-testid="around" style={{ color: 'var(--a63-surface-sidebar)' }} />
      </UIProvider>
    )
    const style = (id: string) => getComputedStyle(screen.getByTestId(id))
    return {
      around: style('around').color,
      body: style('body'),
      document: style('document').color,
      line: style('line').color,
      sidebar: style('sidebar'),
      window: getComputedStyle(screen.getByRole('region', { name: 'Files' })),
    }
  }

  it.each(CASES)('has two grounds: $theme, $mode, $os', look => {
    const { around, body, document, sidebar, window } = parts(look)
    expect(sidebar.backgroundColor).toBe(around)
    // On macOS the bar stands over the content, on Windows over the sidebar too.
    expect(window.backgroundColor).toBe(look.os === 'macos' ? document : around)
    expect([CLEAR, document]).toContain(body.backgroundColor)
    if (look.os === 'windows') {
      expect(body.backgroundColor).toBe(document)
    }
  })

  it.each(['macos', 'windows'] as const)(
    'draws Aqua’s stripes on the content’s ground only: %s',
    os => {
      const { body, sidebar, window } = parts({ mode: 'light', os, theme: 'aqua' })
      const content = os === 'macos' ? window : body
      expect(content.backgroundImage).toContain('gradient')
      expect(sidebar.backgroundImage).toBe('none')
      if (os === 'windows') expect(window.backgroundImage).not.toContain('gradient')
    }
  )

  it.each(CASES)('draws every seam with one line: $theme, $mode, $os', look => {
    const isFilled = look.theme === 'retro' || look.theme === 'terminal'
    for (const variant of ['title', 'toolbar'] as const) {
      const { body, line, sidebar } = parts(look, { variant })
      expect(sidebar.borderInlineEndWidth).toBe('1px')
      expect(sidebar.borderInlineEndColor).toBe(line)
      // A filled bar is its own edge.
      const under = isFilled ? CLEAR : line
      expect(body.borderBlockStartWidth).toBe('1px')
      expect(body.borderBlockStartColor).toBe(under)
      if (look.os === 'windows') {
        expect(sidebar.borderBlockStartWidth).toBe('1px')
        expect(sidebar.borderBlockStartColor).toBe(under)
      }
      cleanup()
    }
  })

  it.each(['retro', 'terminal'] as const)(
    'draws the line once the bar loses its fill: %s',
    theme => {
      const { body, line } = parts({ mode: 'light', os: 'macos', theme }, { isActive: false })
      expect(body.borderBlockStartColor).toBe(line)
    }
  )

  it.each(['modern', 'aqua'] as const)('parts the two grounds in dark mode too: %s', theme => {
    const { around, document } = parts({ mode: 'dark', os: 'macos', theme })
    expect(around).not.toBe(document)
  })
})

describe('a window among others', () => {
  it('keeps its layers to itself, so a window in front covers all of it', () => {
    render(
      <UIProvider os="macos">
        {['Back', 'Front'].map((name, index) => (
          <Window
            key={name}
            style={{ height: 200, left: 100 * index, position: 'absolute', top: 0, width: 300 }}
          >
            <WindowTitleBar onClose={noop} title={name} variant="toolbar" />
            <WindowSidebar style={{ width: 120 }}>Places</WindowSidebar>
            <WindowBody>Body</WindowBody>
          </Window>
        ))}
      </UIProvider>
    )
    const front = screen.getByRole('region', { name: 'Front' })
    const { left, top } = front.getBoundingClientRect()
    expect(front.contains(document.elementFromPoint(left + 100, top + 26))).toBe(true)
  })

  it('keeps its controls in reach when the tools do not fit', () => {
    render(
      <UIProvider os="windows">
        <Window style={{ width: 320 }}>
          <WindowTitleBar onClose={noop} onMinimize={noop} title="Files" variant="toolbar">
            <div style={{ flex: 'none', width: 400 }}>Tools</div>
          </WindowTitleBar>
          <WindowBody>Body</WindowBody>
        </Window>
      </UIProvider>
    )
    const window = screen.getByRole('region', { name: 'Files' }).getBoundingClientRect()
    const close = screen.getByRole('button', { name: 'Close' })
    const { right, width, x, y } = close.getBoundingClientRect()
    expect(right).toBeLessThanOrEqual(window.right)
    expect(close.contains(document.elementFromPoint(x + width / 2, y + 10))).toBe(true)
  })
})

describe('a group of tools on a macOS plate', () => {
  function tools(formFactor: 'phone' | undefined) {
    render(
      <UIProvider formFactor={formFactor} os="macos" theme="macos">
        <Window style={{ height: 300, width: 390 }}>
          <WindowTitleBar
            leading={
              <Toolbar aria-label="Files, view">
                <ToolbarGroup aria-label="View" data-testid="plate">
                  <ToolbarButton aria-label="Icons" pressed size="icon" />
                  <ToolbarButton aria-label="List" pressed={false} size="icon" />
                </ToolbarGroup>
              </Toolbar>
            }
            title="Files"
            variant="toolbar"
          />
          <WindowBody>Body</WindowBody>
        </Window>
      </UIProvider>
    )
    const measure = (element: HTMLElement) => {
      const box = element.getBoundingClientRect()
      const corner = Number.parseFloat(getComputedStyle(element).borderTopLeftRadius)
      return { box, corner: Math.min(corner, box.height / 2, box.width / 2) }
    }
    return {
      list: measure(screen.getByRole('button', { name: 'List' })),
      on: measure(screen.getByRole('button', { name: 'Icons' })),
      plate: measure(screen.getByTestId('plate')),
    }
  }

  it.each([
    { formFactor: undefined, inset: 6, plateHeight: 36 },
    { formFactor: 'phone' as const, inset: 4, plateHeight: 44 },
  ])(
    'shows the plate evenly around the tool that is on, corner in corner ($plateHeight px)',
    ({ formFactor, inset, plateHeight }) => {
      const { on, plate } = tools(formFactor)
      expect(plate.box.height).toBeCloseTo(plateHeight, 0)
      expect(on.box.top - plate.box.top).toBeCloseTo(inset, 0)
      expect(plate.box.bottom - on.box.bottom).toBeCloseTo(inset, 0)
      expect(on.box.left - plate.box.left).toBeCloseTo(inset, 0)
      expect(plate.corner - on.corner).toBeCloseTo(inset, 0)
    }
  )

  it('keeps the tools a touch target apart on a phone', () => {
    const { list, on } = tools('phone')
    expect(list.box.left - on.box.left).toBeCloseTo(44, 0)
  })
})

describe('the ends of a bar on a phone', () => {
  const PAGE_MARGIN = 16

  function bar(
    os: 'macos' | 'windows',
    hasTool: boolean,
    theme: 'retro' | 'terminal' | typeof os = os
  ) {
    const tool = (name: string) => (
      <Toolbar aria-label={name}>
        <ToolbarGroup>
          <ToolbarButton aria-label={name} size="icon">
            <svg data-testid={name} height="18" viewBox="0 0 24 24" width="18" />
          </ToolbarButton>
        </ToolbarGroup>
      </Toolbar>
    )
    render(
      <UIProvider formFactor="phone" os={os} theme={theme}>
        <Window data-testid="window" style={{ height: 300, width: 390 }}>
          <WindowTitleBar
            leading={hasTool ? tool('Back') : undefined}
            title="Files"
            variant="toolbar"
          >
            {tool('Search')}
          </WindowTitleBar>
          <WindowBody>Body</WindowBody>
        </Window>
      </UIProvider>
    )
    const { left, right } = screen.getByTestId('window').getBoundingClientRect()
    const group = (name: string) =>
      screen.getByRole('button', { name }).parentElement?.getBoundingClientRect()
    const icon = (name: string) => screen.getByTestId(name).getBoundingClientRect()
    return { group, icon, left, right }
  }

  it('puts the plates on the page margin at both ends', () => {
    const { group, left, right } = bar('macos', true)
    expect((group('Back')?.left ?? 0) - left).toBeCloseTo(PAGE_MARGIN, 0)
    expect(right - (group('Search')?.right ?? 0)).toBeCloseTo(PAGE_MARGIN, 0)
  })

  it('leaves as much room under the plates as between them', () => {
    const { group } = bar('macos', true)
    const back = group('Back')
    const line = screen.getByText('Body').closest('.a63-Window-body')?.getBoundingClientRect().top
    expect((line ?? 0) - (back?.bottom ?? 0)).toBeCloseTo(12, 0)
    expect(screen.getByText('Files').getBoundingClientRect().left - (back?.right ?? 0)).toBeCloseTo(
      12,
      0
    )
  })

  it.each([
    { os: 'macos', theme: 'retro' },
    { os: 'windows', theme: 'retro' },
    { os: 'macos', theme: 'terminal' },
    { os: 'windows', theme: 'terminal' },
  ] as const)(
    'shows more of a filled bar around a plate than the plate shows around its icon ($theme, $os)',
    ({ os, theme }) => {
      const { group, icon, left, right } = bar(os, true, theme)
      const back = group('Back')
      const inside = icon('Back').left - (back?.left ?? 0)
      const box = screen.getByText('Files').closest('.a63-Window-title-bar')
      const filled = box?.getBoundingClientRect()
      const above = (back?.top ?? 0) - (filled?.top ?? 0)
      const below = (filled?.bottom ?? 0) - (back?.bottom ?? 0)
      expect((back?.left ?? 0) - left).toBeCloseTo(PAGE_MARGIN, 0)
      expect(right - (group('Search')?.right ?? 0)).toBeCloseTo(PAGE_MARGIN, 0)
      expect(above).toBeCloseTo(below, 0)
      expect(above).toBeGreaterThan(inside)
    }
  )

  it('puts the icons there where the tools have no plate, as far in at both ends', () => {
    const { icon, left, right } = bar('windows', true)
    const start = icon('Back').left - left
    expect(right - icon('Search').right).toBeCloseTo(start, 0)
    // The drawing starts about 2px inside the icon's box.
    expect(Math.abs(start + 2 - PAGE_MARGIN)).toBeLessThanOrEqual(2)
  })

  it.each(['macos', 'windows'] as const)('starts a title without a tool there (%s)', os => {
    const { left } = bar(os, false)
    expect(screen.getByText('Files').getBoundingClientRect().left - left).toBeCloseTo(
      PAGE_MARGIN,
      0
    )
  })
})
