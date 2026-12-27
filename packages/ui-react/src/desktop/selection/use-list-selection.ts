'use client'

import { platformCommands, platformConventions } from '@atom63/ui-foundation'
import * as React from 'react'

import { UIEnvironmentContext } from '../../environment-context'
import { useKeyboard, useShortcut } from '../../hooks/use-shortcut'
import { nearestInRow, searchLabels } from './list-geometry'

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
  onMouseDown: React.MouseEventHandler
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
  selectAll: () => void
  clear: () => void
}

const TYPE_AHEAD_PAUSE = 500
const NOTHING: ReadonlySet<string> = new Set()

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
  const focusLeaves =
    platformConventions[os ?? (keyboard === 'apple' ? 'macos' : 'windows')].list.focus === 'apart'
  const selectAllKeys = useShortcut(platformCommands.selectAll)
  const openKeys = useShortcut(platformCommands.open)

  const [ownIds, setOwnIds] = React.useState(defaultSelectedIds)
  const [active, setActive] = React.useState<string | null>(null)
  const anchor = React.useRef<string | null>(null)
  const nodes = React.useRef(new Map<string, HTMLElement>())
  const hasFocus = React.useRef(false)
  // The item a press already dealt with, so the click that ends it does nothing more.
  const pressed = React.useRef<string | null>(null)
  const typed = React.useRef({ text: '', at: 0 })

  // An item that left the list is not selected: a command must never act on what cannot be seen.
  const givenIds = controlledIds ?? ownIds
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

  // Focus inside an item that was removed falls to the page, and the keys would go with it.
  React.useLayoutEffect(() => {
    if (hasFocus.current && activeId !== null && document.activeElement === document.body)
      nodes.current.get(activeId)?.focus({ preventScroll: true })
  }, [activeId, items])

  const commit = (ids: ReadonlySet<string>): void => {
    if (ids.size === selectedIds.size && [...ids].every(id => selectedIds.has(id))) return
    setOwnIds(ids)
    onSelectedIdsChange?.(ids)
  }
  const selectOnly = (id: string): void => {
    anchor.current = id
    commit(new Set([id]))
  }
  const toggle = (id: string): void => {
    anchor.current = id
    const next = new Set(selectedIds)
    if (!next.delete(id)) next.add(id)
    commit(next)
  }
  /** Selects from the anchor to `id`. The anchor stays, so the range can shrink again. */
  const extend = (id: string, keep: boolean): void => {
    if (indexOf(anchor.current) < 0) anchor.current = selectedIds.size > 0 ? activeId : id
    const ends = [indexOf(anchor.current), indexOf(id)].sort((a, b) => a - b)
    const range = items.slice(ends[0], (ends[1] ?? 0) + 1).map(item => item.id)
    commit(new Set(keep ? [...selectedIds, ...range] : range))
  }
  const selectAll = (): void => commit(new Set(items.map(item => item.id)))
  const clear = (): void => {
    anchor.current = null
    commit(NOTHING)
  }

  // On an Apple keyboard Ctrl and a click are the secondary click, so Command adds to a selection
  // there whichever system is chosen.
  const isAdding = (event: React.MouseEvent): boolean =>
    keyboard === 'apple' ? event.metaKey : event.ctrlKey

  const press = (id: string, event: React.MouseEvent): void => {
    setActive(id)
    if (event.shiftKey) extend(id, isAdding(event))
    else if (isAdding(event)) toggle(id)
    else selectOnly(id)
  }

  const moveTo = (id: string, event: React.KeyboardEvent): void => {
    event.preventDefault()
    const alone = focusLeaves && (event.ctrlKey || event.metaKey)
    if (event.shiftKey) extend(id, alone)
    else if (!alone) selectOnly(id)
    setActive(id)
    nodes.current.get(id)?.focus()
  }

  const target = (event: React.KeyboardEvent, from: number): string | undefined => {
    const { key } = event
    if (key === 'Home') return items[0]?.id
    if (key === 'End') return items.at(-1)?.id
    const isVertical = key === 'ArrowUp' || key === 'ArrowDown'
    if (!isVertical && (layout === 'list' || !/^Arrow(Left|Right)$/.test(key))) return undefined
    const isRtl = !isVertical && getComputedStyle(event.currentTarget).direction === 'rtl'
    const step = key === 'ArrowDown' || key === (isRtl ? 'ArrowLeft' : 'ArrowRight') ? 1 : -1
    if (isVertical && layout === 'grid') {
      const boxes = items.map(item => nodes.current.get(item.id)?.getBoundingClientRect())
      return items[nearestInRow(boxes, from, step)]?.id
    }
    return items[Math.min(Math.max(from + step, 0), items.length - 1)]?.id
  }

  const onKeyDown = (event: React.KeyboardEvent): void => {
    // A field or a button inside an item keeps its keys.
    if (activeId === null || event.defaultPrevented) return
    if (event.target !== nodes.current.get(activeId)) return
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
      if (event.shiftKey) extend(activeId, hasCommand)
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
        nodes.current.get(found.id)?.focus()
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
    selectAll,
    clear,
    listProps: {
      role: 'listbox',
      'aria-multiselectable': true,
      onBlur: event => {
        hasFocus.current = event.currentTarget.contains(event.relatedTarget)
      },
      onFocus: event => {
        hasFocus.current = true
        for (const [id, node] of nodes.current) if (node === event.target) setActive(id)
      },
      onKeyDown,
      onMouseDown: event => {
        const isOnItem = [...nodes.current.values()].some(node =>
          node.contains(event.target as Node)
        )
        if (isOnItem || event.button !== 0) return
        // The press would take the focus off the list, and the arrows with it.
        event.preventDefault()
        if (activeId !== null) nodes.current.get(activeId)?.focus({ preventScroll: true })
        if (!event.shiftKey && !isAdding(event)) clear()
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
        if (event.button !== 0 || (keyboard === 'apple' && event.ctrlKey)) return
        // Pressing one of several selected items may start a drag of them all, so the selection
        // waits for the click.
        if (selectedIds.has(id) && !event.shiftKey && !isAdding(event)) return
        press(id, event)
        pressed.current = id
      },
      onClick: event => {
        if (pressed.current !== id) press(id, event)
        pressed.current = null
      },
      onContextMenu: () => {
        setActive(id)
        if (!selectedIds.has(id)) selectOnly(id)
      },
      onDoubleClick: event => {
        if (!event.shiftKey && !isAdding(event)) onOpen?.(new Set([id]))
      },
    }),
  }
}
