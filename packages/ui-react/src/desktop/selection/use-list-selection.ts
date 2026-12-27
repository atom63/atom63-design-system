'use client'

import { platformCommands, platformConventions } from '@atom63/ui-foundation'
import * as React from 'react'

import { UIEnvironmentContext } from '../../environment-context'
import { useKeyboard, useShortcut } from '../../hooks/use-shortcut'
import { nearestInRow, pageAway, scrollerOf, searchLabels, viewOf } from './list-geometry'
import { type SelectionBoxRect, useBoxDrag } from './use-box-drag'

export interface ListSelectionItem {
  readonly id: string
  /** The name the person reads. Typing its first letters goes to the item. */
  readonly label: string
}

export interface ListSelectionOptions {
  /** The items in the order they are drawn. */
  items: readonly ListSelectionItem[]
  /** `grid` for icons in rows: Up and Down go to the item above or below, Left and Right along the row. */
  layout?: 'list' | 'grid'
  selectedIds?: ReadonlySet<string>
  defaultSelectedIds?: ReadonlySet<string>
  onSelectedIdsChange?: (ids: ReadonlySet<string>) => void
  /** Called for a double click, and for the chosen system's Open keys, with the ids to open. */
  onOpen?: (ids: ReadonlySet<string>) => void
}

export interface ListSelectionListProps {
  role: 'listbox'
  'aria-multiselectable': true
  onBlur: React.FocusEventHandler
  onFocus: React.FocusEventHandler
  onKeyDown: React.KeyboardEventHandler
  onMouseDown: React.MouseEventHandler<HTMLElement>
}

export interface ListSelectionItemProps {
  role: 'option'
  'aria-selected': boolean
  tabIndex: 0 | -1
  ref: (node: HTMLElement | null) => void
  onClick: React.MouseEventHandler
  onContextMenu: React.MouseEventHandler
  onDoubleClick: React.MouseEventHandler
  onMouseDown: React.MouseEventHandler
}

export interface ListSelection {
  selectedIds: ReadonlySet<string>
  /** Spread on the element around the items, and give it an accessible name. */
  listProps: ListSelectionListProps
  /** Spread on each item's element. */
  getItemProps: (id: string) => ListSelectionItemProps
  /** The box being dragged around items, or null. Pass it to `SelectionBox`, drawn last in the list. */
  selectionBox: SelectionBoxRect | null
  selectAll: () => void
  clear: () => void
}

const TYPE_AHEAD_PAUSE = 500
const NOTHING: ReadonlySet<string> = new Set()
const CONTROLS = 'a, button, input, select, textarea, [contenteditable], [role="scrollbar"]'

const isSame = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean =>
  a.size === b.size && [...a].every(id => b.has(id))

/**
 * Whether the pointer is on the element itself. React also sends it the events of a menu or a dialog
 * opened from inside, drawn elsewhere, and a field or a button in an item answers its own.
 */
function isOwn({ currentTarget, target }: React.MouseEvent): boolean {
  if (!(target instanceof Element) || !currentTarget.contains(target)) return false
  const control = target.closest(CONTROLS)
  return !control || control === currentTarget || !currentTarget.contains(control)
}

/** Whether a press is on the scrollbar of the element under the pointer, which reports it as its own. */
function isOnScrollbar({ clientX, clientY, target }: React.MouseEvent): boolean {
  if ((target as Element).clientWidth === 0) return false
  const { bottom, left, right, top } = viewOf(target as Element)
  return clientX < left || clientY < top || clientX > right || clientY > bottom
}

/**
 * Selecting several items of a list the way the chosen system does (`UIProvider os`), with the
 * pointer and the keyboard. It draws nothing: the app draws the items and how a selected one looks.
 */
export function useListSelection({
  items,
  layout = 'list',
  selectedIds: controlledIds,
  defaultSelectedIds = NOTHING,
  onSelectedIdsChange,
  onOpen,
}: ListSelectionOptions): ListSelection {
  const { os } = React.useContext(UIEnvironmentContext)
  const keyboard = useKeyboard()
  const habits = platformConventions[os ?? (keyboard === 'apple' ? 'macos' : 'windows')].list
  const focusLeaves = habits.focus === 'apart'
  const selectAllKeys = useShortcut(platformCommands.selectAll)
  const openKeys = useShortcut(platformCommands.open)

  const [ownIds, setOwnIds] = React.useState(defaultSelectedIds)
  const [active, setActive] = React.useState<string | null>(null)
  // Where a range starts.
  const [anchor, setAnchor] = React.useState<string | null>(null)
  const nodes = React.useRef(new Map<string, HTMLElement>())
  const hasFocus = React.useRef(false)
  // The item a press already dealt with, so the click that ends it does nothing more.
  const pressed = React.useRef<string | null>(null)
  const typed = React.useRef({ text: '', at: 0 })
  // The selection a dragged box started from, and whether the box flips what it touches.
  const sweepFrom = React.useRef({ before: NOTHING, kept: NOTHING, isToggle: false })

  // An item that left the list is not selected: a command must never act on what cannot be seen.
  const givenIds = controlledIds ?? ownIds
  // The app selected something else, a menu's Select All for one: the arrows go on from there.
  const [knownIds, setKnownIds] = React.useState(givenIds)
  if (!isSame(givenIds, knownIds)) {
    setKnownIds(givenIds)
    setActive(null)
    setAnchor(null)
  }
  const selectedIds = React.useMemo(
    () => new Set(items.filter(item => givenIds.has(item.id)).map(item => item.id)),
    [givenIds, items]
  )
  const indexOf = (id: string | null): number => items.findIndex(item => item.id === id)
  const activeId =
    items.find(item => item.id === active)?.id ??
    items.find(item => selectedIds.has(item.id))?.id ??
    items[0]?.id ??
    null

  // The focus falls to the page when what held it is removed (an item, a field that renamed one),
  // and stays behind when the app selects another item. The keys would go with it. No dependencies:
  // a removal inside an item changes nothing this hook knows of.
  React.useLayoutEffect(() => {
    const node = activeId === null ? undefined : nodes.current.get(activeId)
    const { activeElement } = document
    if (!hasFocus.current || !node || node === activeElement) return
    const isLost = activeElement === document.body
    const isLeftBehind = [...nodes.current.values()].some(other => other === activeElement)
    if (!isLost && !isLeftBehind) return
    // The ring goes along with the focus: drawn for the keyboard, not while a box is dragged.
    const focusVisible = isLost ? undefined : activeElement?.matches(':focus-visible')
    node.focus({ focusVisible, preventScroll: true })
  })

  const commit = (ids: ReadonlySet<string>): void => {
    // Against what was given: an id that is out of sight is dropped by the next choice.
    if (isSame(ids, givenIds)) return
    setOwnIds(ids)
    setKnownIds(ids)
    onSelectedIdsChange?.(ids)
  }
  const selectOnly = (id: string): void => {
    setAnchor(id)
    commit(new Set([id]))
  }
  const toggle = (id: string): void => {
    setAnchor(id)
    const next = new Set(selectedIds)
    if (!next.delete(id)) next.add(id)
    commit(next)
  }
  /** Selects from the anchor to `id`. The anchor stays, so the range can shrink again. */
  const extend = (id: string, keep: boolean, from: string): void => {
    const start = indexOf(anchor) < 0 ? from : anchor
    setAnchor(start)
    const ends = [indexOf(start), indexOf(id)].sort((a, b) => a - b)
    const range = items.slice(ends[0], (ends[1] ?? 0) + 1).map(item => item.id)
    commit(new Set(keep ? [...selectedIds, ...range] : range))
  }
  const selectAll = (): void => commit(new Set(items.map(item => item.id)))
  const clear = (): void => {
    setAnchor(null)
    commit(NOTHING)
  }

  const boxDrag = useBoxDrag({
    nodes,
    onSweep: ids => {
      const { isToggle, kept } = sweepFrom.current
      const indexes = items.flatMap((item, index) => (ids.has(item.id) ? [index] : []))
      const first = indexes[0] ?? 0
      const last = indexes.at(-1) ?? -1
      // A fast scroll can pass rows that a long list never drew. The box went over them too.
      const touched =
        layout === 'list' ? items.slice(first, last + 1) : items.filter(item => ids.has(item.id))
      const next = new Set(kept)
      for (const { id } of touched) if (!next.delete(id) || !isToggle) next.add(id)
      commit(next)
    },
    onEnd: (from, to) => {
      // Shift and the arrows go on from the end the pointer reached.
      setAnchor(from)
      setActive(to ?? activeId)
    },
    onCancel: () => commit(sweepFrom.current.before),
  })

  // On an Apple keyboard Ctrl and a click are the secondary click, so Command adds to a selection
  // there whichever system is chosen.
  const hasCommandKey = (event: React.MouseEvent): boolean =>
    keyboard === 'apple' ? event.metaKey : event.ctrlKey
  const isAdding = (event: React.MouseEvent): boolean =>
    event.shiftKey ? layout === 'grid' && habits.shiftClickInGrid === 'add' : hasCommandKey(event)

  const press = (id: string, event: React.MouseEvent): void => {
    setActive(id)
    if (isAdding(event)) toggle(id)
    else if (event.shiftKey)
      extend(id, hasCommandKey(event), selectedIds.size > 0 ? (activeId ?? id) : id)
    else selectOnly(id)
  }

  /** Focuses an item and scrolls no further than it takes to see it; the focus alone would centre it. */
  const reveal = (id: string): void => {
    const node = nodes.current.get(id)
    if (!node) return
    node.focus({ preventScroll: true })
    // jsdom, which an app's own tests may run in, has no scrollIntoView.
    if (typeof node.scrollIntoView === 'function')
      node.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  const moveTo = (id: string, event: React.KeyboardEvent): void => {
    event.preventDefault()
    const alone = focusLeaves && (event.ctrlKey || event.metaKey)
    if (event.shiftKey) extend(id, alone, activeId ?? id)
    else if (!alone) selectOnly(id)
    setActive(id)
    reveal(id)
  }

  const target = (event: React.KeyboardEvent, from: number): string | undefined => {
    const { key } = event
    // Left to the browser, which scrolls the list.
    if (habits.pageKeys === 'scroll' && !key.startsWith('Arrow')) return undefined
    const boxesOf = (): (DOMRect | undefined)[] =>
      items.map(item => nodes.current.get(item.id)?.getBoundingClientRect())
    if (key === 'PageUp' || key === 'PageDown') {
      const view = viewOf(scrollerOf(event.currentTarget, 'y'))
      return items[pageAway(boxesOf(), from, key === 'PageDown' ? 1 : -1, view)]?.id
    }
    if (key === 'Home') return items[0]?.id
    if (key === 'End') return items.at(-1)?.id
    const isVertical = key === 'ArrowUp' || key === 'ArrowDown'
    if (!isVertical && (layout === 'list' || !/^Arrow(Left|Right)$/.test(key))) return undefined
    const isRtl = !isVertical && getComputedStyle(event.currentTarget).direction === 'rtl'
    const step = key === 'ArrowDown' || key === (isRtl ? 'ArrowLeft' : 'ArrowRight') ? 1 : -1
    if (isVertical && layout === 'grid') {
      return items[nearestInRow(boxesOf(), from, step)]?.id
    }
    return items[Math.min(Math.max(from + step, 0), items.length - 1)]?.id
  }

  const onKeyDown = (event: React.KeyboardEvent): void => {
    // A field or a button inside an item keeps its keys.
    if (activeId === null || event.defaultPrevented) return
    if (![...nodes.current.values()].some(node => node === event.target)) return
    const native = event.nativeEvent
    if (selectAllKeys?.matches(native)) {
      event.preventDefault()
      return selectAll()
    }
    if (onOpen && selectedIds.size > 0 && openKeys?.matches(native)) {
      event.preventDefault()
      return onOpen(selectedIds)
    }
    if (event.altKey) return
    const hasCommand = event.ctrlKey || event.metaKey
    const now = Date.now()
    const isTyping = typed.current.text !== '' && now - typed.current.at < TYPE_AHEAD_PAUSE
    if (event.key === ' ' && !(isTyping && !hasCommand)) {
      // Where the focus always sits on the selection, Space belongs to the app.
      if (!focusLeaves) return
      event.preventDefault()
      if (event.shiftKey) extend(activeId, hasCommand, activeId)
      else if (hasCommand) toggle(activeId)
      else selectOnly(activeId)
      return
    }
    if (event.key.length === 1 && !hasCommand && !native.isComposing) {
      const text = (isTyping ? typed.current.text : '') + event.key
      typed.current = { text, at: now }
      const found = items[searchLabels(items, text, indexOf(activeId))]
      event.preventDefault()
      if (found) {
        selectOnly(found.id)
        setActive(found.id)
        reveal(found.id)
      }
      return
    }
    if (hasCommand && !focusLeaves) return
    const next = target(event, indexOf(activeId))
    if (next === undefined) return
    // The first arrow selects the item the focus is on, where the two always go together.
    const isFirst = !focusLeaves && selectedIds.size === 0 && event.key.startsWith('Arrow')
    moveTo(isFirst ? activeId : next, event)
  }

  return {
    selectedIds,
    selectionBox: boxDrag.box,
    selectAll,
    clear,
    listProps: {
      role: 'listbox',
      'aria-multiselectable': true,
      onBlur: event => {
        hasFocus.current = event.currentTarget.contains(event.relatedTarget)
      },
      onFocus: event => {
        if (!event.currentTarget.contains(event.target)) return
        hasFocus.current = true
        for (const [id, node] of nodes.current) if (node === event.target) setActive(id)
      },
      onKeyDown,
      onMouseDown: event => {
        if (event.button === 1 || !isOwn(event) || isOnScrollbar(event)) return
        // Another button, while a box is dragged.
        if (boxDrag.isPressed && event.button !== 0) return event.preventDefault()
        if ([...nodes.current.values()].some(node => node.contains(event.target as Node))) return
        // The press would take the focus off the list, and the arrows with it.
        event.preventDefault()
        // The pointer put it there, so no ring is drawn until a key is used.
        const node = activeId === null ? undefined : nodes.current.get(activeId)
        node?.focus({ focusVisible: false, preventScroll: true })
        const isToggle = hasCommandKey(event)
        const isKept = event.shiftKey || isToggle
        sweepFrom.current = {
          before: selectedIds,
          kept: isKept ? selectedIds : NOTHING,
          isToggle,
        }
        if (!isKept) clear()
        const isSecondary = event.button !== 0 || (keyboard === 'apple' && event.ctrlKey)
        if (!isSecondary) boxDrag.start(event)
      },
    },
    getItemProps: id => ({
      role: 'option',
      'aria-selected': selectedIds.has(id),
      tabIndex: id === activeId ? 0 : -1,
      ref: node => {
        if (node) nodes.current.set(id, node)
        else nodes.current.delete(id)
      },
      onMouseDown: event => {
        pressed.current = null
        if (event.button !== 0 || (keyboard === 'apple' && event.ctrlKey) || !isOwn(event)) return
        // Pressing one of several selected items may start a drag of them all, so the selection
        // waits for the click.
        if (selectedIds.has(id) && (isAdding(event) || !event.shiftKey)) return
        press(id, event)
        pressed.current = id
      },
      onClick: event => {
        // A click with no press before it comes from assistive technology or a script.
        if (isOwn(event) && (event.detail === 0 || pressed.current !== id)) press(id, event)
        pressed.current = null
      },
      onContextMenu: event => {
        if (!isOwn(event)) return
        setActive(id)
        if (!selectedIds.has(id)) selectOnly(id)
      },
      onDoubleClick: event => {
        if (isOwn(event) && !event.shiftKey && !hasCommandKey(event)) onOpen?.(new Set([id]))
      },
    }),
  }
}
