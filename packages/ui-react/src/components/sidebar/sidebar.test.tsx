import { DirectionProvider } from '@base-ui/react/direction-provider'
import { fireEvent, render, waitFor, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { UIProvider } from '../../provider'
import { PortalContainerProvider } from '../portal-container'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuRow,
  SidebarMenuSubButton,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from './sidebar'

function OpenState() {
  return <output data-testid="open">{String(useSidebar().open)}</output>
}

describe('Sidebar', () => {
  it('renders the sidebar shell + a menu button with their slots', () => {
    const { container } = render(
      <SidebarProvider>
        <Sidebar>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton>Home</SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )

    const sidebar = container.querySelector('[data-slot="sidebar"]')
    expect(sidebar).not.toBeNull()

    const button = container.querySelector('[data-slot="sidebar-menu-button"]')
    expect(button).not.toBeNull()
    expect(button).toHaveClass('a63-Sidebar-menu-button')
    expect(button).toHaveTextContent('Home')
    expect(button).toHaveAttribute('data-size', 'md')
    expect(button).toHaveAttribute('data-active', 'false')
  })

  it('renders a static menu row that is not a control', () => {
    const { container } = render(
      <SidebarProvider>
        <Sidebar collapsible="icon">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuRow size="lg">
                <span>Ada Lovelace</span>
              </SidebarMenuRow>
            </SidebarMenuItem>
          </SidebarMenu>
        </Sidebar>
      </SidebarProvider>
    )
    const row = container.querySelector('[data-slot="sidebar-menu-row"]')
    expect(row?.tagName).toBe('DIV')
    expect(row).toHaveClass('a63-Sidebar-menu-row')
    expect(row).toHaveAttribute('data-size', 'lg')
    expect(row).not.toHaveAttribute('role')
    expect(row).not.toHaveAttribute('tabindex')
  })

  it('reflects the active + size + variant data attributes on a menu button', () => {
    const { container } = render(
      <SidebarProvider>
        <Sidebar>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive size="lg" variant="outline">
                Active
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </Sidebar>
      </SidebarProvider>
    )

    const button = container.querySelector('[data-slot="sidebar-menu-button"]')
    expect(button).toHaveAttribute('data-active', 'true')
    expect(button).toHaveAttribute('data-size', 'lg')
    expect(button).toHaveAttribute('data-variant', 'outline')
  })

  it('defaults menu buttons to the neutral tone and forwards tone="accent"', () => {
    const { container } = render(
      <SidebarProvider>
        <Sidebar>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton isActive>Neutral</SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton isActive tone="accent">
                Accent
              </SidebarMenuButton>
              <SidebarMenuSubButton href="#sub" isActive tone="accent">
                Sub
              </SidebarMenuSubButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </Sidebar>
      </SidebarProvider>
    )
    const [neutral, accent] = container.querySelectorAll('[data-slot="sidebar-menu-button"]')
    expect(neutral).toHaveAttribute('data-tone', 'neutral')
    expect(accent).toHaveAttribute('data-tone', 'accent')
    expect(container.querySelector('[data-slot="sidebar-menu-sub-button"]')).toHaveAttribute(
      'data-tone',
      'accent'
    )
  })

  it('renders a non-collapsible sidebar when collapsible="none"', () => {
    const { container } = render(
      <SidebarProvider>
        <Sidebar collapsible="none">
          <SidebarContent>content</SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )

    const sidebar = container.querySelector('[data-slot="sidebar"]')
    expect(sidebar).toHaveClass('a63-Sidebar--static')
    expect(sidebar).toHaveAttribute('data-collapsible', 'none')
    expect(sidebar).toHaveAttribute('data-state', 'expanded')
    expect(sidebar).toHaveAttribute('data-variant', 'sidebar')
  })

  it('forwards variant="plain", a column with no fill or divider', () => {
    const { container } = render(
      <SidebarProvider>
        <Sidebar collapsible="none" variant="plain">
          <SidebarContent>content</SidebarContent>
        </Sidebar>
      </SidebarProvider>
    )

    expect(container.querySelector('[data-slot="sidebar"]')).toHaveAttribute(
      'data-variant',
      'plain'
    )
  })

  it('throws when useSidebar is used outside a provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() =>
      render(
        <Sidebar>
          <SidebarContent />
        </Sidebar>
      )
    ).toThrow('useSidebar must be used within a SidebarProvider.')
    spy.mockRestore()
  })

  it('toggles on Cmd/Ctrl+B but leaves the key to text fields and editors', () => {
    const { getByTestId, getByRole } = render(
      <SidebarProvider>
        <OpenState />
        <textarea aria-label="Notes" />
        <div aria-label="Editor" contentEditable role="textbox" suppressContentEditableWarning>
          <span>text</span>
        </div>
      </SidebarProvider>
    )

    fireEvent.keyDown(window, { key: 'b', ctrlKey: true })
    expect(getByTestId('open')).toHaveTextContent('false')

    const inTextarea = fireEvent.keyDown(getByRole('textbox', { name: 'Notes' }), {
      key: 'b',
      metaKey: true,
    })
    const inEditor = fireEvent.keyDown(getByRole('textbox', { name: 'Editor' }).firstChild!, {
      key: 'b',
      ctrlKey: true,
    })
    expect(inTextarea).toBe(true)
    expect(inEditor).toBe(true)
    expect(getByTestId('open')).toHaveTextContent('false')
  })

  it('turns the shortcut off with keyboardShortcut={false}', () => {
    const { getByTestId } = render(
      <SidebarProvider keyboardShortcut={false}>
        <OpenState />
      </SidebarProvider>
    )

    const notCancelled = fireEvent.keyDown(window, { key: 'b', ctrlKey: true })
    expect(notCancelled).toBe(true)
    expect(getByTestId('open')).toHaveTextContent('true')
  })

  it('does not write the cookie when the open state is controlled', () => {
    document.cookie = 'sidebar_state=; path=/; max-age=0'
    const onOpenChange = vi.fn()
    render(
      <SidebarProvider open onOpenChange={onOpenChange}>
        <OpenState />
      </SidebarProvider>
    )

    fireEvent.keyDown(window, { key: 'b', ctrlKey: true })
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(document.cookie).not.toContain('sidebar_state')
  })

  it('portals the mobile sheet into PortalContainerProvider', async () => {
    const originalInnerWidth = Object.getOwnPropertyDescriptor(window, 'innerWidth')
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 })
    const portalHost = document.createElement('div')
    document.body.append(portalHost)

    try {
      const { container, getByRole } = render(
        <PortalContainerProvider container={portalHost}>
          <SidebarProvider>
            <Sidebar aria-label="Mobile navigation">
              <SidebarContent>Mobile content</SidebarContent>
            </Sidebar>
            <SidebarTrigger aria-label="Open mobile navigation" />
          </SidebarProvider>
        </PortalContainerProvider>
      )

      const trigger = getByRole('button', { name: 'Open mobile navigation' })
      await waitFor(() => expect(container.querySelector('[data-slot="sidebar"]')).toBeNull())
      fireEvent.click(trigger)

      await waitFor(() => {
        expect(portalHost.querySelector('[data-mobile="true"]')).toHaveTextContent('Mobile content')
      })
      // The sheet is a dialog named after the sidebar, with no landmark of its own inside.
      const sheet = within(portalHost)
      expect(sheet.getByRole('dialog', { name: 'Mobile navigation' })).toBeInTheDocument()
      expect(sheet.queryByRole('region')).toBeNull()
    } finally {
      portalHost.remove()
      if (originalInnerWidth) {
        Object.defineProperty(window, 'innerWidth', originalInnerWidth)
      }
    }
  })

  describe('render', () => {
    it('hands the children to a childless render element, as Base UI does', () => {
      /* eslint-disable jsx-a11y/anchor-has-content, jsx-a11y/heading-has-content --
         the empty render elements are the point: the parts fill them with their children. */
      const { getByRole, getByText } = render(
        <SidebarProvider>
          <SidebarMenuButton render={<a href="/inbox" />}>Inbox</SidebarMenuButton>
          <SidebarMenuSubButton render={<a href="/sub" />}>Sub page</SidebarMenuSubButton>
          <SidebarGroupLabel render={<h2 />}>Workspace</SidebarGroupLabel>
        </SidebarProvider>
      )
      /* eslint-enable jsx-a11y/anchor-has-content, jsx-a11y/heading-has-content */
      expect(getByRole('link', { name: 'Inbox' })).toHaveAttribute('href', '/inbox')
      expect(getByRole('link', { name: 'Sub page' })).toHaveAttribute('href', '/sub')
      expect(getByText('Workspace').tagName.toLowerCase()).toBe('h2')
    })

    it('hands the children to a childless render element in the action parts', () => {
      /* eslint-disable jsx-a11y/anchor-has-content -- the parts fill the empty anchors. */
      const { getByRole } = render(
        <SidebarProvider>
          <SidebarGroupAction render={<a href="/projects/new" />}>Add project</SidebarGroupAction>
          <SidebarMenuAction render={<a href="/inbox/settings" />}>
            Inbox settings
          </SidebarMenuAction>
        </SidebarProvider>
      )
      /* eslint-enable jsx-a11y/anchor-has-content */
      expect(getByRole('link', { name: 'Add project' })).toHaveAttribute('href', '/projects/new')
      expect(getByRole('link', { name: 'Inbox settings' })).toHaveAttribute(
        'href',
        '/inbox/settings'
      )
    })

    it('keeps the content of a render element that brings its own', () => {
      const { getByRole } = render(
        <SidebarProvider>
          <SidebarMenuButton render={<a href="/home">Home</a>} />
        </SidebarProvider>
      )
      expect(getByRole('link', { name: 'Home' })).toHaveAttribute(
        'data-slot',
        'sidebar-menu-button'
      )
    })

    it('still renders the child element with asChild', () => {
      const { getByRole } = render(
        <SidebarProvider>
          <SidebarMenuButton asChild>
            <a href="/docs">Docs</a>
          </SidebarMenuButton>
        </SidebarProvider>
      )
      expect(getByRole('link', { name: 'Docs' })).toHaveAttribute(
        'data-slot',
        'sidebar-menu-button'
      )
    })
  })

  it('opens the phone sheet from the inline start under RTL, with localised names', async () => {
    const originalInnerWidth = Object.getOwnPropertyDescriptor(window, 'innerWidth')
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 })
    try {
      const { getByRole } = render(
        <DirectionProvider direction="rtl">
          <SidebarProvider>
            <Sidebar mobileDescription="قائمة التنقل" mobileTitle="الشريط الجانبي">
              <SidebarContent>المحتوى</SidebarContent>
            </Sidebar>
            <SidebarTrigger label="تبديل الشريط الجانبي" />
          </SidebarProvider>
        </DirectionProvider>
      )
      const trigger = getByRole('button', { name: 'تبديل الشريط الجانبي' })
      await waitFor(() => expect(document.querySelector('[data-slot="sidebar"]')).toBeNull())
      fireEvent.click(trigger)
      const dialog = await waitFor(() => getByRole('dialog', { name: 'الشريط الجانبي' }))
      expect(dialog).toHaveAttribute('data-side', 'right')
      expect(dialog).toHaveAccessibleDescription('قائمة التنقل')
    } finally {
      if (originalInnerWidth) Object.defineProperty(window, 'innerWidth', originalInnerWidth)
    }
  })

  it('takes a collapsed offcanvas sidebar out of the tab order and the accessibility tree', () => {
    const { container, rerender } = render(
      <SidebarProvider open={false}>
        <Sidebar collapsible="offcanvas">
          <SidebarMenuButton>Home</SidebarMenuButton>
        </Sidebar>
      </SidebarProvider>
    )
    const panel = () => container.querySelector('[data-slot="sidebar-container"]')
    expect(panel()).toHaveAttribute('inert')

    rerender(
      <SidebarProvider open>
        <Sidebar collapsible="offcanvas">
          <SidebarMenuButton>Home</SidebarMenuButton>
        </Sidebar>
      </SidebarProvider>
    )
    expect(panel()).not.toHaveAttribute('inert')

    rerender(
      <SidebarProvider open={false}>
        <Sidebar collapsible="icon">
          <SidebarMenuButton>Home</SidebarMenuButton>
        </Sidebar>
      </SidebarProvider>
    )
    expect(panel()).not.toHaveAttribute('inert')
  })

  it('is a named landmark however it collapses', () => {
    for (const collapsible of ['none', 'offcanvas', 'icon'] as const) {
      const { getByRole, queryByRole, rerender, unmount } = render(
        <SidebarProvider>
          <Sidebar collapsible={collapsible}>
            <nav aria-label="Main">
              <SidebarMenuButton>Home</SidebarMenuButton>
            </nav>
            <SidebarFooter>Ada</SidebarFooter>
          </Sidebar>
        </SidebarProvider>
      )
      expect(getByRole('region', { name: 'Sidebar' })).toHaveTextContent('Ada')

      rerender(
        <SidebarProvider>
          <Sidebar aria-label="Mailboxes" collapsible={collapsible} role="navigation" />
        </SidebarProvider>
      )
      expect(getByRole('navigation', { name: 'Mailboxes' })).toBeInTheDocument()

      rerender(
        <SidebarProvider>
          <h2 id="mail">Mail</h2>
          <Sidebar aria-labelledby="mail" collapsible={collapsible} />
        </SidebarProvider>
      )
      expect(getByRole('region', { name: 'Mail' })).not.toHaveAttribute('aria-label')

      // Everything inside already sits in the caller's landmarks: no landmark and no stray name.
      rerender(
        <SidebarProvider>
          <Sidebar collapsible={collapsible} role="none">
            <nav aria-label="Main" />
          </Sidebar>
        </SidebarProvider>
      )
      expect(queryByRole('region')).toBeNull()
      expect(document.querySelector('[role="none"]')).not.toHaveAttribute('aria-label')
      unmount()
    }
  })

  it('takes its landmark name from the UI labels or the phone title', () => {
    const { getByRole, rerender } = render(
      <UIProvider labels={{ sidebar: '侧边栏' }}>
        <SidebarProvider>
          <Sidebar />
        </SidebarProvider>
      </UIProvider>
    )
    expect(getByRole('region', { name: '侧边栏' })).toBeInTheDocument()

    rerender(
      <SidebarProvider>
        <Sidebar mobileTitle="Workspace" />
      </SidebarProvider>
    )
    expect(getByRole('region', { name: 'Workspace' })).toBeInTheDocument()
  })

  it('marks the active menu button and sub button as the current page', () => {
    const { getByRole } = render(
      <SidebarProvider>
        <Sidebar>
          <SidebarMenuButton isActive render={<a href="/home">Home</a>} />
          <SidebarMenuButton render={<a href="/inbox">Inbox</a>} />
          <SidebarMenuSubButton href="/settings" isActive>
            Settings
          </SidebarMenuSubButton>
        </Sidebar>
      </SidebarProvider>
    )
    expect(getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')
    expect(getByRole('link', { name: 'Inbox' })).not.toHaveAttribute('aria-current')
    expect(getByRole('link', { name: 'Settings' })).toHaveAttribute('aria-current', 'page')
  })
})
