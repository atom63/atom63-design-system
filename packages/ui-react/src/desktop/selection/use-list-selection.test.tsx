import type { OsSystem } from '@atom63/ui-foundation'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type ReactElement, type ReactNode, useState } from 'react'
import { createPortal } from 'react-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { UIProvider } from '../../provider'
import { nearestInRow, pageAway, searchLabels } from './list-geometry'
import { type ListSelectionOptions, useListSelection } from './use-list-selection'

const names = ['Albums', 'Books', 'Budget', 'Notes', 'Photos', 'Work']
const files = names.map(label => ({ id: label.toLowerCase(), label }))

interface FilesProps extends Partial<ListSelectionOptions> {
  inside?: ReactNode
}

function Files({ inside, items = files, ...options }: FilesProps): ReactElement {
  const { getItemProps, listProps } = useListSelection({ items, ...options })
  return (
    <div {...listProps} aria-label="Files" data-testid="list">
      {items.map(({ id, label }) => (
        <div key={id} {...getItemProps(id)}>
          {label}
          {id === 'books' && inside}
        </div>
      ))}
    </div>
  )
}

function show(os: OsSystem, options: FilesProps = {}) {
  const view = (next: FilesProps): ReactElement => (
    <UIProvider os={os}>
      <Files {...options} {...next} />
    </UIProvider>
  )
  const { container, rerender } = render(view({}))
  return { container, update: (next: FilesProps) => rerender(view(next)) }
}

const item = (name: string): HTMLElement => screen.getByRole('option', { name })
const selected = (): string[] =>
  screen.queryAllByRole('option', { selected: true }).map(node => node.textContent)
const focused = (): string | null | undefined => document.activeElement?.textContent

const useAppleKeyboard = (): void => {
  vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel')
}

afterEach(() => vi.restoreAllMocks())

describe.each<OsSystem>(['macos', 'windows'])('a list on %s', os => {
  it('has no axe violations and one stop for Tab', async () => {
    const { container } = show(os)
    expect((await axe(container)).violations).toEqual([])
    expect(screen.getAllByRole('option').filter(node => node.tabIndex === 0)).toHaveLength(1)
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true')
  })

  it('selects with a click, adds with Ctrl and takes a range with Shift', async () => {
    const user = userEvent.setup()
    show(os)
    await user.click(item('Books'))
    await user.keyboard('{Control>}')
    await user.click(item('Work'))
    await user.click(item('Books'))
    await user.keyboard('{/Control}')
    expect(selected()).toEqual(['Work'])
    await user.click(item('Books'))
    await user.keyboard('{Shift>}')
    await user.click(item('Photos'))
    expect(selected()).toEqual(['Books', 'Budget', 'Notes', 'Photos'])
    await user.click(item('Albums'))
    expect(selected()).toEqual(['Albums', 'Books'])
  })

  it('grows and shrinks a range with Shift and the arrows', async () => {
    const user = userEvent.setup()
    show(os)
    await user.click(item('Budget'))
    await user.keyboard('{Shift>}{ArrowDown}{ArrowDown}')
    expect(selected()).toEqual(['Budget', 'Notes', 'Photos'])
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}')
    expect(selected()).toEqual(['Books', 'Budget'])
    await user.keyboard('{/Shift}')
  })

  it('keeps several selected while one of them is pressed, so they can be dragged', () => {
    show(os, { defaultSelectedIds: new Set(['books', 'notes']) })
    fireEvent.mouseDown(item('Books'))
    expect(selected()).toEqual(['Books', 'Notes'])
    fireEvent.click(item('Books'))
    expect(selected()).toEqual(['Books'])
  })

  it('keeps the selection under a secondary click, and moves it to an item outside', () => {
    show(os, { defaultSelectedIds: new Set(['books', 'notes']) })
    fireEvent.contextMenu(item('Notes'))
    expect(selected()).toEqual(['Books', 'Notes'])
    fireEvent.contextMenu(item('Work'))
    expect(selected()).toEqual(['Work'])
  })

  it('clears on a press beside the items and keeps the arrows', async () => {
    const user = userEvent.setup()
    show(os)
    await user.click(item('Books'))
    await user.click(screen.getByTestId('list'))
    expect(selected()).toEqual([])
    await user.keyboard('{ArrowDown}')
    expect(selected()).toHaveLength(1)
  })

  it('goes to the name being typed, and through those that share a letter', async () => {
    const user = userEvent.setup()
    show(os)
    await user.tab()
    await user.keyboard('bu')
    expect(selected()).toEqual(['Budget'])
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 1000)
    await user.keyboard('bb')
    expect(selected()).toEqual(['Budget'])
    await user.keyboard('b')
    expect(selected()).toEqual(['Books'])
  })

  it('opens the item of a double click, and answers a click without a press', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    show(os, { onOpen })
    await user.dblClick(item('Notes'))
    expect(onOpen.mock.calls).toEqual([[new Set(['notes'])]])
    fireEvent.click(item('Work'))
    expect(selected()).toEqual(['Work'])
  })

  it('never reports an item that left the list, and keeps the focus in it', async () => {
    const user = userEvent.setup()
    const onSelectedIdsChange = vi.fn()
    const { update } = show(os, {
      defaultSelectedIds: new Set(['albums', 'work']),
      onSelectedIdsChange,
    })
    await user.tab()
    expect(focused()).toBe('Albums')
    update({ items: files.slice(1) })
    expect(selected()).toEqual(['Work'])
    expect(focused()).toBe('Work')
    await user.keyboard('{Control>}')
    await user.click(item('Books'))
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith(new Set(['work', 'books']))
  })

  it('leaves the keys of a field inside an item alone', async () => {
    const user = userEvent.setup()
    function Rename(): ReactElement {
      const { getItemProps, listProps } = useListSelection({ items: files.slice(0, 2) })
      const [name, setName] = useState('')
      return (
        <div {...listProps} aria-label="Files">
          <div {...getItemProps('albums')}>
            <input aria-label="Name" onChange={event => setName(event.target.value)} value={name} />
          </div>
          <div {...getItemProps('books')}>Books</div>
        </div>
      )
    }
    render(
      <UIProvider os={os}>
        <Rename />
      </UIProvider>
    )
    screen.getByLabelText('Name').focus()
    await user.keyboard('b b{ArrowDown}')
    expect(screen.getByLabelText('Name')).toHaveValue('b b')
    expect(selected()).toEqual([])
  })
})

describe('what goes on around the items', () => {
  const both = new Set(['books', 'notes'])

  it('keeps the selection while a menu opened from an item is used', () => {
    const onOpen = vi.fn()
    const menu = createPortal(<div data-testid="menu">Get Info</div>, document.body)
    show('macos', { defaultSelectedIds: both, inside: menu, onOpen })
    fireEvent.mouseDown(screen.getByTestId('menu'))
    fireEvent.click(screen.getByTestId('menu'))
    fireEvent.doubleClick(screen.getByTestId('menu'))
    expect(selected()).toEqual(['Books', 'Notes'])
    expect(onOpen).not.toHaveBeenCalled()
  })

  it('goes on from what the app selected', async () => {
    const user = userEvent.setup()
    const { update } = show('macos', { selectedIds: new Set(['albums']) })
    await user.click(item('Albums'))
    const onSelectedIdsChange = vi.fn()
    update({ onSelectedIdsChange, selectedIds: new Set(['photos']) })
    expect(focused()).toBe('Photos')
    await user.keyboard('{Shift>}{ArrowDown}{/Shift}')
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith(new Set(['photos', 'work']))
  })

  it('waits for the click before it takes one item out, so all can be dragged with the key', () => {
    show('windows', { defaultSelectedIds: both })
    fireEvent.mouseDown(item('Books'), { ctrlKey: true })
    expect(selected()).toEqual(['Books', 'Notes'])
    fireEvent.click(item('Books'), { ctrlKey: true })
    expect(selected()).toEqual(['Notes'])
  })

  it('drops an id that is out of sight with the next choice', () => {
    const onSelectedIdsChange = vi.fn()
    const { update } = show('windows', {
      defaultSelectedIds: new Set(['work']),
      onSelectedIdsChange,
    })
    update({ items: files.slice(0, 3) })
    fireEvent.mouseDown(screen.getByTestId('list'))
    expect(onSelectedIdsChange).toHaveBeenLastCalledWith(new Set())
    update({ items: files })
    expect(selected()).toEqual([])
  })

  it('starts a range at the focused item when nothing is selected', async () => {
    const user = userEvent.setup()
    show('windows')
    await user.tab()
    await user.keyboard('{Shift>}{ArrowDown}{/Shift}')
    expect(selected()).toEqual(['Albums', 'Books'])
  })

  it('keeps the selection when the scrollbar is pressed, and clears on a secondary press', () => {
    show('windows', { defaultSelectedIds: both })
    const list = screen.getByTestId('list')
    vi.spyOn(list, 'clientWidth', 'get').mockReturnValue(100)
    vi.spyOn(list, 'clientHeight', 'get').mockReturnValue(100)
    fireEvent.mouseDown(list, { clientX: 108, clientY: 50 })
    expect(selected()).toEqual(['Books', 'Notes'])
    fireEvent.mouseDown(list, { button: 2, clientX: 50, clientY: 50 })
    expect(selected()).toEqual([])
  })

  it('leaves a field in an item alone and takes the focus back when it closes', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    const { update } = show('macos', { inside: <input aria-label="Name" />, onOpen })
    await user.click(item('Work'))
    await user.dblClick(screen.getByLabelText('Name'))
    expect(selected()).toEqual(['Work'])
    expect(onOpen).not.toHaveBeenCalled()
    update({ inside: null })
    expect(focused()).toBe('Work')
  })

  it('answers a click from assistive technology after a drag', () => {
    show('windows')
    fireEvent.mouseDown(item('Books'))
    fireEvent.dragStart(item('Books'))
    item('Books').focus()
    fireEvent.keyDown(item('Books'), { key: 'End' })
    fireEvent.click(item('Books'))
    expect(selected()).toEqual(['Books'])
  })
})

describe('the habits that differ', () => {
  it('adds one item with Shift and a click among icons on macOS, and takes the range on Windows', async () => {
    const user = userEvent.setup()
    show('macos', { layout: 'grid' })
    show('windows', { layout: 'grid' })
    const [mac, windows] = screen.getAllByRole('listbox')
    for (const list of [mac, windows]) {
      if (!list) throw new Error('Both lists are drawn.')
      const at = (name: string): HTMLElement => within(list).getByRole('option', { name })
      await user.click(at('Books'))
      await user.keyboard('{Shift>}')
      await user.click(at('Notes'))
      await user.keyboard('{/Shift}')
      expect(within(list).getAllByRole('option', { selected: true })).toHaveLength(
        list === mac ? 2 : 3
      )
    }
  })

  it('goes to the first and the last item with Home and End on Windows, and leaves them on macOS', async () => {
    const user = userEvent.setup()
    show('windows')
    await user.click(item('Budget'))
    await user.keyboard('{Shift>}{End}{/Shift}')
    expect(selected()).toEqual(['Budget', 'Notes', 'Photos', 'Work'])
    await user.keyboard('{Home}')
    expect(selected()).toEqual(['Albums'])
    cleanup()
    show('macos')
    await user.click(item('Budget'))
    await user.keyboard('{End}{Shift>}{Home}{/Shift}')
    expect(selected()).toEqual(['Budget'])
  })

  it('moves the focus alone with Ctrl on Windows, and Space selects there', async () => {
    const user = userEvent.setup()
    show('windows')
    await user.click(item('Books'))
    await user.keyboard('{Control>}{ArrowDown}{ArrowDown}{/Control}')
    expect([focused(), ...selected()]).toEqual(['Notes', 'Books'])
    await user.keyboard('{Control>} {/Control}')
    expect(selected()).toEqual(['Books', 'Notes'])
    await user.keyboard('{Control>}{ArrowDown}{Shift>}{ArrowDown}{/Shift}{/Control}')
    expect(selected()).toEqual(['Books', 'Notes', 'Photos', 'Work'])
    await user.keyboard(' ')
    expect(selected()).toEqual(['Work'])
  })

  it('keeps the focus on the selection on macOS and leaves Space to the app', async () => {
    const user = userEvent.setup()
    show('macos')
    await user.tab()
    expect(selected()).toEqual([])
    await user.keyboard('{ArrowDown}')
    expect(selected()).toEqual(['Albums'])
    await user.keyboard('{ArrowDown}{Control>}{ArrowDown}{/Control} ')
    expect([focused(), ...selected()]).toEqual(['Books', 'Books'])
  })

  it('opens with Enter on Windows, and with Command and Down on a Mac', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    const both = new Set(['books', 'notes'])
    const { container } = show('windows', { defaultSelectedIds: both, onOpen })
    await user.tab()
    await user.keyboard('{Enter}')
    expect(onOpen).toHaveBeenLastCalledWith(both)
    container.remove()
    onOpen.mockClear()
    useAppleKeyboard()
    show('macos', { defaultSelectedIds: both, onOpen })
    item('Books').focus()
    await user.keyboard('{Enter}')
    expect(onOpen).not.toHaveBeenCalled()
    await user.keyboard('{Meta>}{ArrowDown}{/Meta}')
    expect(onOpen).toHaveBeenLastCalledWith(both)
  })

  it.each<OsSystem>(['macos', 'windows'])(
    'adds with Command on an Apple keyboard, whose Ctrl and a click are the secondary click (%s)',
    async os => {
      useAppleKeyboard()
      const user = userEvent.setup()
      show(os)
      await user.click(item('Books'))
      await user.keyboard('{Meta>}')
      await user.click(item('Work'))
      await user.keyboard('{/Meta}')
      expect(selected()).toEqual(['Books', 'Work'])
      fireEvent.mouseDown(item('Work'), { ctrlKey: true })
      fireEvent.contextMenu(item('Work'), { ctrlKey: true })
      expect(selected()).toEqual(['Books', 'Work'])
      await user.keyboard('{Meta>}a{/Meta}')
      expect(selected()).toEqual(names)
    }
  )
})

describe('a grid', () => {
  const box = (column: number, row: number, height = 80) => ({
    left: column * 100,
    right: column * 100 + 80,
    top: row * 100,
    bottom: row * 100 + height,
  })
  const boxes = [box(0, 0), box(1, 0, 100), box(2, 0), box(0, 1), box(1, 1)]

  it('goes to the item above or below, and to the nearest in a short row', () => {
    expect(nearestInRow(boxes, 0, 1)).toBe(3)
    expect(nearestInRow(boxes, 1, 1)).toBe(4)
    expect(nearestInRow(boxes, 2, 1)).toBe(4)
    expect(nearestInRow(boxes, 4, -1)).toBe(1)
    expect(nearestInRow(boxes, 3, 1)).toBe(3)
    expect(nearestInRow(boxes, 1, -1)).toBe(1)
  })

  it('goes a page to the last whole row in view, and from there a view on', () => {
    const rows = Array.from({ length: 10 }, (_, row) => [box(0, row), box(1, row)]).flat()
    const view = { bottom: 390, top: 0 }
    expect(pageAway(rows, 1, 1, view)).toBe(7)
    expect(pageAway(rows, 7, 1, view)).toBe(13)
    expect(pageAway(rows, 13, -1, { bottom: 690, top: 300 })).toBe(7)
    expect(pageAway(rows, 18, 1, view)).toBe(18)
    expect(pageAway(rows, 0, -1, view)).toBe(0)
    expect(pageAway(rows, 0, 1, { bottom: 50, top: 0 })).toBe(2)
  })

  it('goes along the row with Left and Right, mirrored where the text runs right to left', async () => {
    const user = userEvent.setup()
    show('windows', { layout: 'grid' })
    await user.click(item('Books'))
    await user.keyboard('{ArrowRight}')
    expect(selected()).toEqual(['Budget'])
    screen.getByTestId('list').style.direction = 'rtl'
    await user.keyboard('{ArrowRight}')
    expect(selected()).toEqual(['Books'])
  })
})

it('finds a name by its start only', () => {
  expect(searchLabels(files, 'no', 0)).toBe(3)
  expect(searchLabels(files, 'x', 0)).toBe(-1)
  expect(searchLabels(files, 'B', 1)).toBe(2)
})
