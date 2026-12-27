// Dragging a box around items and going a page at a time need layout and scrolling, which jsdom has not.
import '@atom63/styles'
import '../styles.css'

import type { OsSystem } from '@atom63/ui-foundation'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { type ReactElement, useState } from 'react'

import { UIProvider } from '../../provider'
import { SelectionBox } from './selection-box'
import { useListSelection } from './use-list-selection'

const ITEM = 40
const PAD = 20

interface FilesProps {
  count?: number
  dir?: 'ltr' | 'rtl'
  height?: number
  layout?: 'grid' | 'list'
  selected?: string[]
}

/** Items of 40 by 40 px with 20 px around them: one column, or three. */
function Files({
  count = 6,
  dir,
  height = 400,
  layout = 'list',
  selected: at = [],
}: FilesProps): ReactElement {
  const items = Array.from({ length: count }, (_, index) => ({
    id: String(index),
    label: String(index),
  }))
  const { getItemProps, listProps, selectionBox } = useListSelection({
    defaultSelectedIds: new Set(at),
    items,
    layout,
  })
  return (
    <div data-testid="scroller" dir={dir} style={{ height, overflowY: 'auto', width: 260 }}>
      <div
        {...listProps}
        aria-label="Files"
        style={{
          display: 'grid',
          gap: PAD,
          gridTemplateColumns: `repeat(${layout === 'grid' ? 3 : 1}, ${ITEM}px)`,
          minHeight: '100%',
          padding: PAD,
          position: 'relative',
          boxSizing: 'border-box',
          alignContent: 'start',
        }}
      >
        {items.map(({ id, label }) => (
          <div key={id} {...getItemProps(id)} style={{ height: ITEM }}>
            {label}
          </div>
        ))}
        <SelectionBox box={selectionBox} data-testid="box" />
      </div>
    </div>
  )
}

const show = (props: FilesProps = {}, os: OsSystem = 'windows') =>
  render(
    <UIProvider os={os}>
      <Files {...props} />
    </UIProvider>
  )

const list = () => screen.getByRole('listbox')
const scroller = () => screen.getByTestId('scroller')
const item = (name: number) => screen.getByRole('option', { name: String(name) })
const selected = () =>
  screen.queryAllByRole('option', { selected: true }).map(node => Number(node.textContent))
const box = () => screen.queryByTestId('box')

/** A point in the scroller, in the window's coordinates. */
function at(x: number, y: number) {
  const { left, top } = scroller().getBoundingClientRect()
  return { clientX: left + x, clientY: top + y }
}
const press = (x: number, y: number, keys = {}) =>
  fireEvent.mouseDown(list(), { ...at(x, y), ...keys })
const move = (x: number, y: number) => fireEvent.mouseMove(document, { ...at(x, y), buttons: 1 })
const release = () => fireEvent.mouseUp(document)
/** Waits for the drag's own frames. */
const until = (check: () => void) => waitFor(check, { timeout: 3000 })

const rounded = ({ bottom, left, right, top }: DOMRect) => {
  const from = scroller().getBoundingClientRect()
  return [left - from.left, top - from.top, right - from.left, bottom - from.top].map(Math.round)
}

describe.each<OsSystem>(['macos', 'windows'])('a box dragged around items on %s', os => {
  it('selects what the box touches and lets go of what it leaves', () => {
    show({ selected: ['5'] }, os)
    press(100, 5)
    expect(selected()).toEqual([])
    move(102, 6)
    expect(box()).toBeNull()
    move(50, 90)
    expect(selected()).toEqual([0, 1])
    expect(rounded(box()!.getBoundingClientRect())).toEqual([50, 5, 100, 90])
    move(50, 70)
    expect(selected()).toEqual([0])
    release()
    expect(box()).toBeNull()
    move(50, 200)
    expect(selected()).toEqual([0])
  })

  it('takes the items of the rows and columns it crosses in a grid', () => {
    show({ layout: 'grid' }, os)
    press(70, 130)
    move(130, 30)
    release()
    expect(selected()).toEqual([1, 4])
  })

  it('adds with Shift and flips with Ctrl', () => {
    show({ selected: ['0', '4'] }, os)
    press(100, 5, { shiftKey: true })
    move(50, 90)
    release()
    expect(selected()).toEqual([0, 1, 4])
    press(100, 5, { ctrlKey: true, metaKey: true })
    move(50, 150)
    expect(selected()).toEqual([2, 4])
    move(50, 90)
    expect(selected()).toEqual([4])
    release()
  })

  it('brings the selection back with Escape', () => {
    const onKeyDown = vi.fn()
    show({ selected: ['5'] }, os)
    document.body.addEventListener('keydown', onKeyDown)
    press(100, 5)
    move(50, 90)
    fireEvent.keyDown(item(0), { key: 'Escape' })
    document.body.removeEventListener('keydown', onKeyDown)
    expect(selected()).toEqual([5])
    expect(box()).toBeNull()
    expect(onKeyDown).not.toHaveBeenCalled()
  })

  it('keeps the box out of the accessibility tree', () => {
    show({}, os)
    press(100, 5)
    move(50, 90)
    expect(box()).toHaveAttribute('aria-hidden', 'true')
    expect(getComputedStyle(box()!).pointerEvents).toBe('none')
    release()
  })
})

describe('a drag', () => {
  it('scrolls at the edge and keeps the start of the box on the content', async () => {
    show({ count: 20, height: 200 })
    press(100, 5)
    move(50, 260)
    await until(() => expect(selected().length).toBeGreaterThan(12))
    expect(scroller().scrollTop).toBeGreaterThan(400)
    expect(
      Math.round(box()!.getBoundingClientRect().top - item(0).getBoundingClientRect().top)
    ).toBe(5 - PAD)
    await until(() => expect(selected()).toHaveLength(20))
    // The box stops at the end of the content and does not make more of it.
    const end = scroller().scrollHeight
    await new Promise(resolve => setTimeout(resolve, 100))
    expect(scroller().scrollHeight).toBe(end)
    release()
  })

  it('follows a wheel, and stays put when it starts near an edge and goes away from it', async () => {
    show({ count: 20, height: 200 })
    press(100, 5)
    move(50, 90)
    scroller().scrollTop = 120
    await until(() => expect(selected()).toEqual([0, 1, 2, 3]))
    release()
    press(100, 195)
    move(50, 150)
    await new Promise(resolve => setTimeout(resolve, 100))
    expect(scroller().scrollTop).toBe(120)
    release()
  })

  it('draws no focus ring, since no key was used', () => {
    show()
    press(100, 5)
    move(50, 90)
    release()
    expect(item(1)).toHaveFocus()
    // Safari and older browsers may not take the hint, and draw one.
    if ('userAgentData' in navigator) expect(item(1).matches(':focus-visible')).toBe(false)
  })

  it('is placed the same where the text runs right to left', () => {
    show({ dir: 'rtl' })
    press(100, 5)
    move(230, 90)
    expect(rounded(box()!.getBoundingClientRect())).toEqual([100, 5, 230, 90])
    expect(selected()).toEqual([0, 1])
    release()
  })

  it('goes on with Shift and an arrow from the end the pointer reached', () => {
    show()
    press(100, 5)
    move(50, 90)
    release()
    expect(document.activeElement).toBe(item(1))
    fireEvent.keyDown(item(1), { key: 'ArrowDown', shiftKey: true })
    expect(selected()).toEqual([0, 1, 2])
  })

  it('goes on from where the pointer is along one row too', () => {
    show({ layout: 'grid' })
    press(200, 5)
    move(30, 6)
    move(30, 50)
    move(30, 30)
    release()
    expect(selected()).toEqual([0, 1, 2])
    expect(item(0)).toHaveFocus()
  })

  it('does not scroll the way the pointer did not go', async () => {
    show({ count: 20, height: 200 })
    scroller().scrollTop = 500
    press(100, 5)
    move(50, 5)
    await new Promise(resolve => setTimeout(resolve, 100))
    expect(scroller().scrollTop).toBe(500)
    release()
  })

  it('leaves the other buttons out of it', () => {
    show({ selected: ['5'] })
    press(100, 5)
    move(50, 90)
    press(100, 5, { button: 2 })
    fireEvent.mouseUp(document, { button: 2 })
    expect(selected()).toEqual([0, 1])
    expect(box()).not.toBeNull()
    fireEvent.keyDown(item(0), { key: 'Escape' })
    expect(selected()).toEqual([5])
  })

  it('ends when the button came up out of sight, and starts from no other press', () => {
    show()
    press(100, 5)
    move(50, 90)
    fireEvent.mouseMove(document, { ...at(50, 200), buttons: 0 })
    expect(box()).toBeNull()
    expect(selected()).toEqual([0, 1])
    press(100, 5, { button: 2 })
    move(50, 90)
    expect(box()).toBeNull()
    fireEvent.mouseDown(item(0), at(30, 30))
    move(50, 150)
    expect(box()).toBeNull()
  })
})

describe('what is around the list', () => {
  const style = document.createElement('style')
  afterEach(() => {
    style.remove()
    window.scrollTo(0, 0)
  })

  it('scrolls the page where the body hands its overflow to the window', async () => {
    style.textContent = 'html, body { height: 100% } body { overflow-x: hidden; margin: 0 }'
    document.head.append(style)
    show({ count: 60, height: 3680 })
    window.scrollTo(0, 1500)
    press(100, 1605)
    move(50, 1690)
    expect(selected()).toEqual([26, 27])
    fireEvent.mouseMove(document, { buttons: 1, clientX: 50, clientY: window.innerHeight + 20 })
    await until(() => expect(window.scrollY).toBeGreaterThan(1600))
    release()
  })

  it.each([{ scale: '2' }, { scale: '0.5' }, { zoom: '2' }])('is measured inside %o', around => {
    render(
      <UIProvider os="windows">
        <div style={{ ...around, transformOrigin: '0 0' }}>
          <Files />
        </div>
      </UIProvider>
    )
    const by = scroller().getBoundingClientRect().width / scroller().offsetWidth
    press(100 * by, 6 * by)
    move(50 * by, 370 * by)
    expect(selected()).toEqual([0, 1, 2, 3, 4, 5])
    expect(rounded(box()!.getBoundingClientRect())).toEqual(
      [50, 6, 100, 370].map(side => Math.round(side * by))
    )
    release()
    // The far side of an enlarged list is blank space, not its scrollbar.
    press(230 * by, 390 * by)
    move(220 * by, 300 * by)
    expect(box()).not.toBeNull()
    release()
  })

  it('scrolls each axis in the element that scrolls it', async () => {
    show({ count: 20, height: 200 })
    list().style.overflowX = 'auto'
    list().style.gridTemplateColumns = '600px'
    act(() => item(0).focus())
    fireEvent.keyDown(item(0), { key: 'PageDown' })
    expect(selected()).toEqual([2])
    press(100, 5)
    move(50, 260)
    await until(() => expect(scroller().scrollTop).toBeGreaterThan(300))
    release()
  })

  it('keeps the rows a long list takes out of the page as it scrolls', async () => {
    function Long(): ReactElement {
      const [first, setFirst] = useState(0)
      const { getItemProps, listProps, selectionBox } = useListSelection({ items: many })
      return (
        <div
          data-testid="scroller"
          onScroll={event => setFirst(Math.floor(event.currentTarget.scrollTop / ITEM))}
          style={{ height: 200, overflowY: 'auto', width: 260 }}
        >
          <div
            {...listProps}
            aria-label="Files"
            style={{ height: many.length * ITEM + PAD, position: 'relative' }}
          >
            {many.slice(first, first + 6).map(({ id, label }) => (
              <div
                key={id}
                {...getItemProps(id)}
                style={{
                  height: ITEM,
                  position: 'absolute',
                  top: PAD + Number(id) * ITEM,
                  width: 80,
                }}
              >
                {label}
              </div>
            ))}
            <SelectionBox box={selectionBox} />
          </div>
        </div>
      )
    }
    const many = Array.from({ length: 60 }, (_, id) => ({ id: String(id), label: String(id) }))
    render(<Long />)
    press(100, 5)
    move(50, 90)
    for (const top of [100, 900, 1400]) {
      scroller().scrollTop = top
      await until(() => expect(selected()).toContain(top / ITEM > 30 ? 36 : Math.ceil(top / ITEM)))
    }
    release()
    scroller().scrollTop = 600
    await until(() => expect(selected()).toEqual([15, 16, 17, 18, 19, 20]))
  })
})

describe('Page Up and Page Down', () => {
  const key = (name: string, options = {}) =>
    fireEvent.keyDown(document.activeElement!, { key: name, ...options })

  it('go to the last whole item in view, then a view further, on Windows', () => {
    // 200 px show three items of 40 with their gaps.
    show({ count: 20, height: 200 })
    act(() => item(0).focus())
    key('PageDown')
    expect(selected()).toEqual([2])
    key('PageDown')
    expect(selected()).toEqual([4])
    key('PageUp')
    expect(selected()).toEqual([2])
    for (let press = 0; press < 12; press++) key('PageDown')
    expect(selected()).toEqual([19])
    key('PageUp', { shiftKey: true })
    expect(selected().length).toBeGreaterThan(2)
  })

  it('scroll no further than it takes to see the item, as the arrows do', () => {
    show({ count: 20, height: 200 })
    act(() => item(2).focus())
    key('ArrowDown')
    expect(scroller().scrollTop).toBe(item(3).offsetTop + ITEM - 200)
  })

  it('stay in the column of a grid', () => {
    show({ count: 30, height: 200, layout: 'grid' })
    act(() => item(1).focus())
    key('PageDown')
    expect(selected()).toEqual([7])
  })

  it('leave the selection and the keys to the browser on macOS', () => {
    show({ count: 20, height: 200, selected: ['1'] }, 'macos')
    act(() => item(1).focus())
    for (const name of ['PageDown', 'PageUp', 'Home', 'End']) expect(key(name)).toBe(true)
    expect(selected()).toEqual([1])
  })
})
