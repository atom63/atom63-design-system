import { platformCommands } from '@atom63/ui-foundation'
import { Dialog, DialogContent, DialogTitle } from '../../components/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '../../components/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/select'
import { UIProvider } from '../../provider'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type ReactElement, type ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { Window, WindowBody, WindowMenubar, WindowTitleBar } from '../window/window'
import { AppMenubar, AppMenuItems } from './app-menubar'
import { type AppMenu, isCommandAvailable, listAppCommands } from './commands'
import { useAppShortcuts } from './use-app-shortcuts'

function menusWith(run: {
  back?: () => void
  rename?: () => void
  save?: () => void
  sidebar?: () => void
}): AppMenu[] {
  return [
    {
      id: 'file',
      label: 'File',
      items: [
        { id: 'save', label: 'Save', keys: 'Mod+S', run: run.save },
        { id: 'rename', label: 'Rename', keys: platformCommands.rename, run: run.rename },
        'separator',
        { id: 'export', label: 'Export', items: [{ id: 'pdf', label: 'As PDF', run: () => {} }] },
        { id: 'copy', label: 'Copy', keys: platformCommands.copy },
      ],
    },
    {
      id: 'view',
      label: 'View',
      items: [
        { id: 'sidebar', label: 'Sidebar', keys: 'Mod+B', checked: true, run: run.sidebar },
        { id: 'back', label: 'Back', keys: platformCommands.back, disabled: true, run: run.back },
      ],
    },
  ]
}

function App({
  children,
  enabled,
  menus,
  onClick,
}: {
  children?: ReactNode
  enabled?: boolean
  menus: readonly AppMenu[]
  onClick?: () => void
}): ReactElement {
  useAppShortcuts(menus, { enabled })
  return (
    <Window onClick={onClick}>
      <WindowTitleBar title="Notes" />
      <WindowMenubar menus={menus} />
      <WindowBody>{children}</WindowBody>
    </Window>
  )
}

const show = (os: 'macos' | 'windows', app: ReactElement) =>
  render(<UIProvider os={os}>{app}</UIProvider>)

/** Presses a key where the focus is, and says whether the app took it. */
const press = (init: KeyboardEventInit, target: Element = document.body): boolean =>
  !fireEvent.keyDown(target, init)

describe('app commands', () => {
  it('keeps the menus in the window on Windows', async () => {
    const { container } = show('windows', <App menus={menusWith({})} />)
    expect(screen.getAllByRole('menuitem').map(item => item.textContent)).toEqual(['File', 'View'])
    expect(await axe(container)).toHaveNoViolations()
  })

  it('leaves the menus to the screen on macOS', () => {
    show('macos', <App menus={menusWith({})} />)
    expect(screen.queryByRole('menubar')).toBeNull()
  })

  it('answers the shortcut the menu shows', async () => {
    const save = vi.fn()
    const rename = vi.fn()
    show('windows', <App menus={menusWith({ rename, save })} />)
    await userEvent.click(screen.getByRole('menuitem', { name: 'File' }))
    expect(await screen.findByRole('menuitem', { name: /^Save/ })).toHaveTextContent('Ctrl+S')
    expect(screen.getByRole('menuitem', { name: /^Rename/ })).toHaveTextContent('F2')
    await userEvent.keyboard('{Escape}')

    expect(press({ ctrlKey: true, key: 's' })).toBe(true)
    expect(save).toHaveBeenCalledOnce()
    press({ key: 'F2' })
    expect(rename).toHaveBeenCalledOnce()
  })

  it('follows the system when a command has other keys there', () => {
    const rename = vi.fn()
    show('macos', <App menus={menusWith({ rename })} />)
    press({ key: 'F2' })
    expect(rename).not.toHaveBeenCalled()
    press({ key: 'Enter' })
    expect(rename).toHaveBeenCalledOnce()
  })

  it('runs a command from its menu without a click on the window', async () => {
    const onClick = vi.fn()
    const save = vi.fn()
    show('windows', <App menus={menusWith({ save })} onClick={onClick} />)
    await userEvent.click(screen.getByRole('menuitem', { name: 'File' }))
    onClick.mockClear()
    await userEvent.click(await screen.findByRole('menuitem', { name: /^Save/ }))
    expect(save).toHaveBeenCalledOnce()
    expect(onClick).not.toHaveBeenCalled()
  })

  it('marks a choice that is on, and flips it once however long its key is held', async () => {
    const sidebar = vi.fn()
    show('windows', <App menus={menusWith({ sidebar })} />)
    press({ ctrlKey: true, key: 'b' })
    expect(press({ ctrlKey: true, key: 'b', repeat: true })).toBe(true)
    expect(sidebar).toHaveBeenCalledOnce()

    await userEvent.click(screen.getByRole('menuitem', { name: 'View' }))
    const item = await screen.findByRole('menuitemcheckbox', { name: /^Sidebar/ })
    expect(item).toHaveAttribute('aria-checked', 'true')
    // A row without a mark keeps the column free, so the names line up.
    expect(screen.getByRole('menuitem', { name: /^Back/ })).toHaveAttribute('data-inset')
    await userEvent.click(item)
    expect(sidebar).toHaveBeenCalledTimes(2)
  })

  it('takes the key of a command that is off, and leaves one it never had to the browser', () => {
    const back = vi.fn()
    show('windows', <App menus={menusWith({ back })} />)
    expect(press({ altKey: true, key: 'ArrowLeft' })).toBe(true)
    expect(back).not.toHaveBeenCalled()
    expect(press({ ctrlKey: true, key: 'c' })).toBe(false)
  })

  it('leaves a text field its own keys', () => {
    const rename = vi.fn()
    const save = vi.fn()
    const undo = vi.fn()
    const menus: AppMenu[] = [
      ...menusWith({ back: () => {}, rename, save }),
      {
        id: 'edit',
        label: 'Edit',
        items: [{ id: 'undo', label: 'Undo', keys: platformCommands.undo, run: undo }],
      },
    ]
    show(
      'windows',
      <App menus={menus}>
        <input aria-label="Name" />
      </App>
    )
    const field = screen.getByRole('textbox')
    expect(press({ ctrlKey: true, key: 'z' }, field)).toBe(false)
    expect(press({ code: 'KeyZ', ctrlKey: true, key: 'я' }, field)).toBe(false)
    expect(press({ key: 'F2' }, field)).toBe(false)
    expect(undo).not.toHaveBeenCalled()
    // A PC's field has no use for Alt+Left, and the browser would leave the page.
    expect(press({ altKey: true, key: 'ArrowLeft' }, field)).toBe(true)
    expect(press({ ctrlKey: true, key: 's' }, field)).toBe(true)
    expect(save).toHaveBeenCalledOnce()
  })

  it('leaves Enter to the control that has focus', () => {
    const rename = vi.fn()
    show(
      'macos',
      <App menus={menusWith({ rename })}>
        <button type="button">Add</button>
      </App>
    )
    expect(press({ key: 'Enter' }, screen.getByRole('button', { name: 'Add' }))).toBe(false)
    expect(rename).not.toHaveBeenCalled()
  })

  it('leaves the keys to a modal dialog', async () => {
    const save = vi.fn()
    show(
      'windows',
      <App menus={menusWith({ save })}>
        <Dialog open>
          <DialogContent>
            <DialogTitle>Delete?</DialogTitle>
          </DialogContent>
        </Dialog>
      </App>
    )
    press({ ctrlKey: true, key: 's' }, await screen.findByRole('dialog'))
    // A press on the backdrop leaves the focus on the page.
    press({ ctrlKey: true, key: 's' })
    expect(save).not.toHaveBeenCalled()
  })

  it('leaves the keys to an open list, and answers in a list of the app', async () => {
    const rename = vi.fn()
    show(
      'windows',
      <App menus={menusWith({ rename })}>
        <div aria-label="Files" role="listbox" tabIndex={0} />
        <Select items={{ a: 'A' }}>
          <SelectTrigger aria-label="Sort">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">A</SelectItem>
          </SelectContent>
        </Select>
      </App>
    )
    press({ key: 'F2' }, screen.getByRole('listbox', { name: 'Files' }))
    expect(rename).toHaveBeenCalledOnce()
    await userEvent.click(screen.getByRole('combobox', { name: 'Sort' }))
    press({ key: 'F2' }, await screen.findByRole('option', { name: 'A' }))
    expect(rename).toHaveBeenCalledOnce()
  })

  it('answers only while enabled', () => {
    const save = vi.fn()
    show('windows', <App enabled={false} menus={menusWith({ save })} />)
    expect(press({ ctrlKey: true, key: 's' })).toBe(false)
    expect(save).not.toHaveBeenCalled()
  })

  it('leaves a key another handler took', () => {
    const save = vi.fn()
    show(
      'windows',
      <App menus={menusWith({ save })}>
        <textarea aria-label="Editor" onKeyDown={event => event.preventDefault()} />
      </App>
    )
    press({ ctrlKey: true, key: 's' }, screen.getByRole('textbox'))
    expect(save).not.toHaveBeenCalled()
  })

  it('folds every menu into one', async () => {
    const menus = menusWith({})
    render(
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger>App</DropdownMenuTrigger>
        <DropdownMenuContent>
          <AppMenuItems items={menus} />
        </DropdownMenuContent>
      </DropdownMenu>
    )
    const names = (await screen.findAllByRole('menuitem')).map(item => item.textContent)
    expect(names).toEqual(['File', 'View'])
  })

  it('draws a bar for the top of the screen on either system', () => {
    show('macos', <AppMenubar menus={menusWith({})} />)
    expect(screen.getByRole('menubar')).toHaveAttribute('data-variant', 'ghost')
  })

  it('draws a title in the bar and keeps the label as its name', async () => {
    const menus: AppMenu[] = [
      {
        id: 'system',
        items: [{ id: 'about', label: 'About', run: vi.fn() }],
        label: 'System',
        title: <svg />,
      },
      {
        id: 'app',
        items: [{ id: 'hide', label: 'Hide', run: vi.fn() }],
        label: 'Notes',
        title: <b>Notes</b>,
      },
      ...menusWith({}),
    ]
    const { container } = show('macos', <AppMenubar menus={menus} />)
    const system = screen.getByRole('menuitem', { name: 'System' })
    expect(system.querySelector('svg')).not.toBeNull()
    expect(system).toHaveTextContent('')
    expect(screen.getByRole('menuitem', { name: 'Notes' }).querySelector('b')).not.toBeNull()
    expect(await axe(container)).toHaveNoViolations()

    // The drawn titles are menus of the bar like any other: the keyboard lands on the first, and an
    // open menu hands over to the next.
    press({ ctrlKey: true, key: 'F2' })
    expect(system).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(await screen.findByRole('menuitem', { name: 'About' })).toBeVisible()
    await userEvent.keyboard('{ArrowRight}')
    expect(await screen.findByRole('menuitem', { name: 'Hide' })).toBeVisible()
  })
})

describe('listAppCommands', () => {
  it('lists the commands of every menu with where they are', () => {
    const commands = listAppCommands(menusWith({ save: () => {} }))
    expect(commands.map(({ id, path }) => [...path, id].join(' › '))).toEqual([
      'File › save',
      'File › rename',
      'File › Export › pdf',
      'File › copy',
      'View › sidebar',
      'View › back',
    ])
    expect(commands.filter(isCommandAvailable).map(({ id }) => id)).toEqual(['save', 'pdf'])
  })
})
