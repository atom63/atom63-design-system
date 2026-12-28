import { osSystems, platformCommands, themes } from '@atom63/ui-foundation'
import {
  type AppCommand,
  type AppMenu,
  AppMenubar,
  useAppShortcuts,
  Window,
  WindowBody,
  WindowMenubar,
  WindowSidebar,
  WindowTitleBar,
} from '@atom63/ui-react/desktop'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  UIProvider,
} from '@atom63/ui-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Columns3,
  Download,
  File,
  Folder,
  LayoutGrid,
  List,
  PanelLeft,
  Share,
  Tag,
} from 'lucide-react'
import { type ReactElement, useEffect, useState } from 'react'

const meta = {
  title: 'Desktop/Window',
  component: Window,
} satisfies Meta<typeof Window>

export default meta
type Story = StoryObj<typeof meta>

const noop = (): void => {}

/** A back window and the front window over it, as a desktop stacks them. */
function Stack({ mode, name }: { mode: 'dark' | 'light'; name: string }): ReactElement {
  const handlers = { onClose: noop, onMaximize: noop, onMinimize: noop }
  return (
    <div
      style={{
        background: 'var(--a63-surface-page)',
        color: 'var(--a63-text-primary)',
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        padding: 16,
      }}
    >
      <Window active={false} style={{ blockSize: 140, marginInlineEnd: 24 }}>
        <WindowTitleBar {...handlers} title={`${name}, back`} />
      </Window>
      <Window style={{ blockSize: 140, marginBlockStart: -72, marginInlineStart: 24 }}>
        <WindowTitleBar {...handlers} title={name} />
        <WindowBody
          style={{ fontSize: 14, padding: 16 }}
        >{`The front window, ${mode}.`}</WindowBody>
      </Window>
    </div>
  )
}

function Systems({ mode }: { mode: 'dark' | 'light' }): ReactElement {
  return (
    <div
      style={{
        display: 'grid',
        gap: 12,
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 20rem), 1fr))',
        inlineSize: 'min(46rem, 100vw - 2rem)',
      }}
    >
      {themes.flatMap(theme =>
        osSystems.map(os => (
          <UIProvider key={theme + os} mode={mode} os={os} theme={theme}>
            <Stack mode={mode} name={`${theme} ${os}`} />
          </UIProvider>
        ))
      )}
    </div>
  )
}

/** Every theme with the habits of each system: the look follows the theme, the controls the system. */
export const SystemsLight: Story = { render: () => <Systems mode="light" /> }

export const SystemsDark: Story = { render: () => <Systems mode="dark" /> }

function Live(): ReactElement {
  const [maximized, setMaximized] = useState(false)
  return (
    <div style={{ blockSize: 320, inlineSize: 'min(40rem, 100vw - 2rem)' }}>
      <Window
        maximized={maximized}
        style={maximized ? { blockSize: '100%' } : { blockSize: 220, inlineSize: '80%' }}
      >
        <WindowTitleBar
          onClose={noop}
          onMaximize={() => setMaximized(value => !value)}
          onMinimize={noop}
          title="A document with a name too long for a narrow window"
        />
        <WindowBody style={{ padding: 16 }}>
          Double-click the title bar to fill the space and again to restore it.
        </WindowBody>
      </Window>
    </div>
  )
}

export const Maximize: Story = {
  render: () => (
    <UIProvider os="windows">
      <Live />
    </UIProvider>
  ),
}

/** A file browser whose menus, shortcuts and body all read the same commands. */
function Files({ os }: { os: (typeof osSystems)[number] }): ReactElement {
  const [folder, setFolder] = useState(1)
  const [sidebar, setSidebar] = useState(true)
  const [focused, setFocused] = useState(false)
  const menus: AppMenu[] = [
    {
      id: 'file',
      label: 'File',
      items: [
        { id: 'open', label: 'Next Folder', run: () => setFolder(value => value + 1) },
        'separator',
        { id: 'rename', label: 'Rename', keys: platformCommands.rename },
      ],
    },
    {
      id: 'view',
      label: 'View',
      items: [
        {
          id: 'sidebar',
          label: 'Show Sidebar',
          keys: 'Mod+S',
          checked: sidebar,
          run: () => setSidebar(value => !value),
        },
      ],
    },
    {
      id: 'go',
      label: 'Go',
      items: [
        {
          id: 'back',
          label: 'Back',
          keys: platformCommands.back,
          disabled: folder === 1,
          run: () => setFolder(value => value - 1),
        },
      ],
    },
  ]
  useAppShortcuts(menus, { enabled: focused })
  return (
    <div
      onBlur={() => setFocused(false)}
      onFocus={() => setFocused(true)}
      style={{ display: 'grid', gap: 8, gridTemplateColumns: 'minmax(0, 1fr)' }}
    >
      {os === 'macos' && <AppMenubar active={focused} aria-label="App menus" menus={menus} />}
      <Window style={{ blockSize: 180 }}>
        <WindowTitleBar onClose={noop} onMinimize={noop} title={`${os}, folder ${folder}`} />
        <WindowMenubar active={focused} menus={menus} />
        <WindowBody style={{ fontSize: 14, padding: 16 }} tabIndex={0}>
          {sidebar ? 'The sidebar is shown.' : 'The sidebar is hidden.'}
        </WindowBody>
      </Window>
    </div>
  )
}

/** One definition of the commands: the screen's bar on macOS, the window's on Windows. */
export const Commands: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 24, inlineSize: 'min(26rem, 100vw - 2rem)' }}>
      {osSystems.map(os => (
        <UIProvider key={os} os={os}>
          <Files os={os} />
        </UIProvider>
      ))}
    </div>
  ),
}

const command = (label: string): AppCommand => ({ id: label, label, run: noop })

const lettered: AppMenu[] = [
  {
    id: 'file',
    label: 'File',
    items: [
      command('New'),
      { ...command('Next Folder'), keys: 'Mod+ArrowRight' },
      { ...command('Rename'), disabled: true },
      'separator',
      { id: 'export', label: 'Export', items: [command('As PDF')] },
    ],
  },
  { id: 'view', label: 'View', items: [{ ...command('Show Sidebar'), checked: true }] },
  { id: 'help', label: '帮助', accessKey: 'H', items: [command('关于')] },
]

function Lettered(): ReactElement {
  useEffect(() => {
    // The titles answer once they have been drawn.
    const frame = requestAnimationFrame(() =>
      document.body.dispatchEvent(
        new KeyboardEvent('keydown', { altKey: true, bubbles: true, code: 'KeyF', key: 'f' })
      )
    )
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <Window style={{ blockSize: 260, inlineSize: 'min(26rem, 100vw - 2rem)' }}>
      <WindowTitleBar onClose={noop} onMinimize={noop} title="Files" />
      <WindowMenubar menus={lettered} />
      <WindowBody />
    </Window>
  )
}

/** Alt and a letter on Windows: the letters are underlined while the keyboard is in the menus. */
export const AccessKeys: Story = {
  parameters: {
    a11y: {
      config: {
        // While a menu is open, Base UI puts a span[aria-owns] pointing at it inside the
        // menubar, which axe rejects as a child of role="menubar". Everything else, the
        // open menu included, is still held to the rule.
        rules: [{ id: 'aria-required-children', selector: '[role]:not([role="menubar"])' }],
      },
    },
  },
  render: () => (
    <UIProvider os="windows">
      <Lettered />
    </UIProvider>
  ),
}

const places = [
  { icon: Clock, label: 'Recents' },
  { icon: Folder, label: 'Desktop' },
  { icon: File, label: 'Documents' },
  { icon: Download, label: 'Downloads' },
]

/** A file browser: its tools are in the title bar and its places in a sidebar. */
function Browser({ active, name }: { active: boolean; name: string }): ReactElement {
  const [open, setOpen] = useState(true)
  return (
    <Window active={active} className="@container" style={{ blockSize: 300 }}>
      <WindowTitleBar
        leading={
          <Toolbar aria-label={`${name}, history`}>
            <ToolbarGroup aria-label="History">
              <ToolbarButton aria-label="Back" size="icon">
                <ChevronLeft />
              </ToolbarButton>
              <ToolbarButton aria-label="Forward" disabled size="icon">
                <ChevronRight />
              </ToolbarButton>
            </ToolbarGroup>
          </Toolbar>
        }
        onClose={noop}
        onMaximize={noop}
        onMinimize={noop}
        sidebarTool={
          <Toolbar aria-label={`${name}, sidebar`} className="@max-md:hidden">
            <ToolbarGroup aria-label="Sidebar">
              <ToolbarButton
                aria-expanded={open}
                aria-label="Sidebar"
                onClick={() => setOpen(!open)}
                size="icon"
              >
                <PanelLeft />
              </ToolbarButton>
            </ToolbarGroup>
          </Toolbar>
        }
        title={name}
        variant="toolbar"
      >
        <Toolbar aria-label={`${name}, view`} className="@max-md:hidden">
          <ToolbarGroup aria-label="View">
            <ToolbarButton aria-label="Icons" pressed size="icon">
              <LayoutGrid />
            </ToolbarButton>
            <ToolbarButton aria-label="List" pressed={false} size="icon">
              <List />
            </ToolbarButton>
            <ToolbarButton aria-label="Columns" pressed={false} size="icon">
              <Columns3 />
            </ToolbarButton>
          </ToolbarGroup>
          <ToolbarGroup aria-label="Actions">
            <ToolbarButton aria-label="Share" size="icon">
              <Share />
            </ToolbarButton>
            <ToolbarButton aria-label="Tags" size="icon">
              <Tag />
            </ToolbarButton>
          </ToolbarGroup>
        </Toolbar>
      </WindowTitleBar>
      {open && (
        <WindowSidebar className="@max-md:hidden">
          <SidebarProvider style={{ minHeight: 0 }}>
            <Sidebar role="none" collapsible="none" style={{ inlineSize: '100%' }}>
              <SidebarContent>
                <SidebarGroup>
                  <SidebarGroupLabel>Favorites</SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {places.map(({ icon: Icon, label }) => (
                        <SidebarMenuItem key={label}>
                          <SidebarMenuButton isActive={label === 'Documents'}>
                            <Icon />
                            <span>{label}</span>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </SidebarContent>
            </Sidebar>
          </SidebarProvider>
        </WindowSidebar>
      )}
      <WindowBody style={{ fontSize: 14, padding: 16 }}>Documents</WindowBody>
    </Window>
  )
}

function Browsers({ mode }: { mode: 'dark' | 'light' }): ReactElement {
  return (
    <div style={{ display: 'grid', gap: 12, inlineSize: 'min(45rem, 100vw - 2rem)' }}>
      {themes.flatMap(theme =>
        osSystems.map(os => (
          <UIProvider key={theme + os} mode={mode} os={os} theme={theme}>
            <div style={{ background: 'var(--a63-surface-page)', padding: 24 }}>
              <Browser active name={`${theme} ${os}`} />
            </div>
          </UIProvider>
        ))
      )}
    </div>
  )
}

/** An app's tools share the title bar, and a sidebar runs beside its body: behind the bar on macOS, under it on Windows. */
export const ToolsLight: Story = { render: () => <Browsers mode="light" /> }

export const ToolsDark: Story = { render: () => <Browsers mode="dark" /> }
