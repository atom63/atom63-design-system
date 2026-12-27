import { osSystems, platformCommands, themes } from '@atom63/ui-foundation'
import {
  type AppMenu,
  AppMenubar,
  useAppShortcuts,
  Window,
  WindowBody,
  WindowMenubar,
  WindowTitleBar,
} from '@atom63/ui-react/desktop'
import { UIProvider } from '@atom63/ui-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { type ReactElement, useState } from 'react'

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
      {os === 'macos' && <AppMenubar aria-label="App menus" menus={menus} />}
      <Window style={{ blockSize: 180 }}>
        <WindowTitleBar onClose={noop} onMinimize={noop} title={`${os}, folder ${folder}`} />
        <WindowMenubar menus={menus} />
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
