// Real keys, a real focus and the browser's own events, which jsdom only imitates.
import '@atom63/styles'
import '../styles.css'

import { render, screen } from '@testing-library/react'
import { type ReactElement, useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'

import { Dialog, DialogContent, DialogTitle } from '../../components/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../components/dropdown-menu'
import { UIProvider } from '../../provider'

import { Window, WindowMenubar, WindowTitleBar } from '../window/window'
import { AppMenubar } from './app-menubar'
import type { AppMenu } from './commands'
import { useAppShortcuts } from './use-app-shortcuts'

function menusWith(ran: (id: string) => void): AppMenu[] {
  const command = (id: string, label: string) => ({ id, label, run: () => ran(id) })
  return [
    {
      id: 'file',
      label: 'File',
      items: [
        command('new', 'New'),
        command('next', 'Next'),
        { ...command('off', 'Off'), disabled: true },
        { id: 'export', label: 'Export', items: [command('pdf', 'As PDF'), command('png', 'PNG')] },
      ],
    },
    { id: 'view', label: 'View', items: [{ ...command('bar', 'Bar'), checked: true }] },
    { id: 'help', label: '帮助', accessKey: 'H', items: [command('about', '关于…')] },
  ]
}

function App({
  active,
  menus,
  os = 'windows',
}: {
  active?: boolean
  menus: AppMenu[]
  os?: 'macos' | 'windows'
}) {
  useAppShortcuts(menus)
  return (
    <UIProvider os={os}>
      <input aria-label="Name" />
      {os === 'macos' ? (
        <AppMenubar active={active} menus={menus} />
      ) : (
        <Window active={active}>
          <WindowTitleBar title="App" />
          <WindowMenubar menus={menus} />
        </Window>
      )}
    </UIProvider>
  )
}

const focused = (): string | null | undefined => document.activeElement?.textContent
const underlined = (): (string | null)[] =>
  [...document.querySelectorAll('u')].map(({ textContent }) => textContent)

async function setUp(props: { active?: boolean; os?: 'macos' | 'windows' } = {}) {
  const ran = vi.fn<(id: string) => void>()
  const { rerender } = render(<App menus={menusWith(ran)} {...props} />)
  const input = screen.getByRole('textbox')
  await userEvent.click(input)
  return { input, ran, rerender }
}

describe('the menu bar from the keyboard on Windows', () => {
  it('goes to the bar with Alt, underlines the letters, and back with Alt', async () => {
    const { input } = await setUp()
    expect(underlined()).toEqual([])

    await userEvent.keyboard('{Alt}')
    await vi.waitFor(() => expect(focused()).toBe('File'))
    expect(underlined()).toEqual(['F', 'V', 'H'])

    await userEvent.keyboard('{Alt}')
    await vi.waitFor(() => expect(document.activeElement).toBe(input))
    await vi.waitFor(() => expect(underlined()).toEqual([]))
  })

  it('goes there with F10 and leaves with Escape', async () => {
    const { input } = await setUp()
    await userEvent.keyboard('{F10}')
    await vi.waitFor(() => expect(focused()).toBe('File'))
    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(document.activeElement).toBe(input))
  })

  it('opens a menu with Alt and its letter, runs a row with the letter, and gives the focus back', async () => {
    const { input, ran } = await setUp()
    await userEvent.keyboard('{Alt>}f{/Alt}')
    await vi.waitFor(() => expect(focused()).toBe('New'))
    expect(underlined()).toEqual(['F', 'V', 'H', 'N', 'x', 'O', 'E'])

    await userEvent.keyboard('x')
    await vi.waitFor(() => expect(ran.mock.calls).toEqual([['next']]))
    await vi.waitFor(() => expect(document.activeElement).toBe(input))
    await vi.waitFor(() => expect(underlined()).toEqual([]))
  })

  it('opens a menu with the letter alone once the bar has the focus', async () => {
    await setUp()
    await userEvent.keyboard('{Alt}v')
    await vi.waitFor(() => expect(focused()).toBe('Bar'))
    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(focused()).toBe('View'))
  })

  it('goes into a submenu with its letter and runs a row there', async () => {
    const { input, ran } = await setUp()
    await userEvent.keyboard('{Alt>}f{/Alt}')
    await vi.waitFor(() => expect(focused()).toBe('New'))
    await userEvent.keyboard('e')
    await vi.waitFor(() => expect(focused()).toBe('As PDF'))
    await userEvent.keyboard('p')
    await vi.waitFor(() => expect(ran.mock.calls).toEqual([['png']]))
    await vi.waitFor(() => expect(document.activeElement).toBe(input))
  })

  it('does nothing with the letter of a command that is not available', async () => {
    const { ran } = await setUp()
    await userEvent.keyboard('{Alt>}f{/Alt}')
    await vi.waitFor(() => expect(focused()).toBe('New'))
    await userEvent.keyboard('o')
    expect(ran).not.toHaveBeenCalled()
    expect(document.querySelector('[role="menu"]')).not.toBeNull()
  })

  it('closes an open menu with Alt and gives the focus back', async () => {
    const { input } = await setUp()
    await userEvent.keyboard('{Alt>}v{/Alt}')
    await vi.waitFor(() => expect(focused()).toBe('Bar'))
    await userEvent.keyboard('{Alt}')
    await vi.waitFor(() => expect(document.activeElement).toBe(input))
    await vi.waitFor(() => expect(document.querySelector('[role="menu"]')).toBeNull())
  })

  it('leaves the bar when nothing had the focus before', async () => {
    const { input, ran } = await setUp()
    input.blur()
    await userEvent.keyboard('{Alt>}f{/Alt}')
    await vi.waitFor(() => expect(focused()).toBe('New'))
    await userEvent.keyboard('n')
    await vi.waitFor(() => expect(ran.mock.calls).toEqual([['new']]))
    await vi.waitFor(() => expect(document.activeElement).toBe(document.body))
    await vi.waitFor(() => expect(underlined()).toEqual([]))
  })

  it('leaves the focus where the command puts it', async () => {
    const other = document.body.appendChild(document.createElement('input'))
    render(<App menus={menusWith(() => other.focus())} />)
    await userEvent.click(screen.getByRole('textbox', { name: 'Name' }))
    await userEvent.keyboard('{Alt>}f{/Alt}')
    await vi.waitFor(() => expect(focused()).toBe('New'))
    await userEvent.keyboard('n')
    await vi.waitFor(() => expect(other).toHaveFocus())
    await vi.waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    expect(other).toHaveFocus()
    other.remove()
  })

  it('leaves the focus in a field the command draws', async () => {
    function Renaming(): ReactElement {
      const [renaming, setRenaming] = useState(false)
      return (
        <>
          <App menus={menusWith(() => setRenaming(true))} />
          {renaming && <input aria-label="New name" ref={node => node?.focus()} />}
        </>
      )
    }
    render(<Renaming />)
    await userEvent.click(screen.getByRole('textbox', { name: 'Name' }))
    await userEvent.keyboard('{Alt>}f{/Alt}')
    await vi.waitFor(() => expect(focused()).toBe('New'))
    await userEvent.keyboard('n')
    await vi.waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    expect(screen.getByRole('textbox', { name: 'New name' })).toHaveFocus()
  })

  it('leaves Alt with another key, or a window behind, alone', async () => {
    const { input, rerender } = await setUp()
    await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}')
    expect(document.activeElement).toBe(input)
    expect(underlined()).toEqual([])

    rerender(<App active={false} menus={menusWith(vi.fn())} />)
    await userEvent.keyboard('{Alt}')
    expect(document.activeElement).toBe(input)
  })

  it('forgets where the keyboard came from once the person goes elsewhere', async () => {
    const { input } = await setUp()
    const other = document.body.appendChild(document.createElement('button'))
    other.textContent = 'Other'
    await userEvent.keyboard('{Alt}')
    await vi.waitFor(() => expect(focused()).toBe('File'))
    await userEvent.click(other)
    await userEvent.click(screen.getByRole('menuitem', { name: /File/ }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'New' }))
    await vi.waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    expect(document.activeElement).not.toBe(input)
    other.remove()
  })

  it('does not run a command while the press that opened the menu is held', async () => {
    const ran = vi.fn<(id: string) => void>()
    const find = { id: 'find', label: 'Find', run: () => ran('find') }
    render(<App menus={[{ id: 'file', label: 'File', items: [find] }]} />)
    const hold = (repeat: boolean): boolean =>
      (document.activeElement ?? document.body).dispatchEvent(
        new KeyboardEvent('keydown', {
          altKey: true,
          bubbles: true,
          code: 'KeyF',
          key: 'f',
          repeat,
        })
      )
    hold(false)
    await vi.waitFor(() => expect(focused()).toBe('Find'))
    hold(true)
    expect(ran).not.toHaveBeenCalled()
    hold(false)
    await vi.waitFor(() => expect(ran).toHaveBeenCalledOnce())
  })

  it('leaves the keys to another open menu', async () => {
    const { ran } = await setUp()
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>More</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Pin</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    )
    await userEvent.click(screen.getByRole('button', { name: 'More' }))
    // The keys are the menu's once the focus is in it, a moment after it is drawn.
    await vi.waitFor(() =>
      expect(screen.getByRole('menu')).toContainElement(document.activeElement as HTMLElement)
    )
    await userEvent.keyboard('{Alt}{Alt>}f{/Alt}')
    expect(screen.getAllByRole('menu')).toHaveLength(1)
    expect(underlined()).toEqual([])
    expect(ran).not.toHaveBeenCalled()
  })

  it('leaves F10 to a command that has it', async () => {
    const run = vi.fn<() => void>()
    render(
      <App
        menus={[
          { id: 'run', label: 'Run', items: [{ id: 'step', label: 'Step', keys: 'F10', run }] },
        ]}
      />
    )
    await userEvent.keyboard('{F10}')
    expect(run).toHaveBeenCalledOnce()
    expect(focused()).not.toBe('Run')
  })

  it('stays in the bar with Escape when Tab came to it', async () => {
    await setUp()
    await userEvent.keyboard('{Tab}{Escape}')
    expect(focused()).toBe('File')
  })

  it('gives a dialog the place the keyboard came from to return to', async () => {
    function Asking(): ReactElement {
      const [open, setOpen] = useState(false)
      return (
        <>
          <App menus={menusWith(() => setOpen(true))} />
          <Dialog onOpenChange={setOpen} open={open}>
            <DialogContent>
              <DialogTitle>Sure?</DialogTitle>
            </DialogContent>
          </Dialog>
        </>
      )
    }
    render(<Asking />)
    const input = screen.getByRole('textbox')
    await userEvent.click(input)
    await userEvent.keyboard('{Alt>}f{/Alt}')
    await vi.waitFor(() => expect(focused()).toBe('New'))
    await userEvent.keyboard('n')
    await vi.waitFor(() =>
      expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement)
    )
    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(input).toHaveFocus())
  })

  it('leaves Alt during a drag to the drag', async () => {
    const { input } = await setUp()
    input.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    await userEvent.keyboard('{Alt}')
    expect(input).toHaveFocus()
    input.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))
    await userEvent.keyboard('{Alt}')
    await vi.waitFor(() => expect(focused()).toBe('File'))
  })

  it('goes on when the app takes the open menu away', async () => {
    const { rerender } = await setUp()
    const menus = menusWith(vi.fn())
    await userEvent.keyboard('{Alt>}f{/Alt}')
    await vi.waitFor(() => expect(focused()).toBe('New'))
    rerender(<App menus={menus.slice(1)} />)
    await vi.waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
    await userEvent.keyboard('{Alt>}v{/Alt}')
    await vi.waitFor(() => expect(focused()).toBe('Bar'))
  })

  it('keeps the menus open when a submenu follows at once', async () => {
    const { ran } = await setUp()
    await userEvent.keyboard('{Alt>}f{/Alt}e')
    await vi.waitFor(() => expect(focused()).toBe('As PDF'))
    await new Promise(resolve => setTimeout(resolve, 300))
    expect(focused()).toBe('As PDF')
    await userEvent.keyboard('p')
    await vi.waitFor(() => expect(ran.mock.calls).toEqual([['png']]))
  })

  it('still opens from the pointer, one menu at a time', async () => {
    const { ran } = await setUp()
    await userEvent.click(screen.getByRole('menuitem', { name: 'File' }))
    await vi.waitFor(() => expect(document.querySelectorAll('[role="menu"]')).toHaveLength(1))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Next' }))
    await vi.waitFor(() => expect(ran.mock.calls).toEqual([['next']]))
  })

  it('moves to the next menu with the arrows and still gives the focus back', async () => {
    const { input, ran } = await setUp()
    await userEvent.keyboard('{Alt>}f{/Alt}')
    await vi.waitFor(() => expect(focused()).toBe('New'))
    await userEvent.keyboard('{ArrowRight}')
    await vi.waitFor(() => expect(screen.getByRole('menu')).toHaveTextContent('Bar'))
    await vi.waitFor(() => expect(screen.getByRole('menu')).toHaveFocus())
    await userEvent.keyboard('b')
    await vi.waitFor(() => expect(ran.mock.calls).toEqual([['bar']]))
    await vi.waitFor(() => expect(document.activeElement).toBe(input))
  })
})

describe('the menu bar from the keyboard on macOS', () => {
  it('has no letters, ignores Alt and takes Control+F2', async () => {
    const { input } = await setUp({ os: 'macos' })
    expect(screen.getByRole('menuitem', { name: '帮助' }).textContent).toBe('帮助')
    await userEvent.keyboard('{Alt}')
    await userEvent.keyboard('{Alt>}f{/Alt}')
    expect(document.activeElement).toBe(input)

    await userEvent.keyboard('{Control>}{F2}{/Control}')
    await vi.waitFor(() => expect(focused()).toBe('File'))
    expect(underlined()).toEqual([])
    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(document.activeElement).toBe(input))
  })
})
