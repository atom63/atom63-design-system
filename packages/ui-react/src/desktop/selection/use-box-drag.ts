import * as React from 'react'

import { type Box, scaleOf, scrollerOf, viewOf } from './list-geometry'

/** The box, in pixels from the top left corner of the list's content. */
export interface SelectionBoxRect {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

interface Point {
  readonly x: number
  readonly y: number
}

interface Press {
  readonly list: HTMLElement
  /** Where the press was in the window, and in the list's content. */
  readonly pointer: Point
  readonly start: Point
}

export interface BoxDragOptions {
  /** The items' elements by id, in any order. */
  nodes: React.RefObject<Map<string, HTMLElement>>
  /** Called as the box changes, with the ids of the items it touches. */
  onSweep: (ids: ReadonlySet<string>) => void
  /** Called when the button is released, with the touched items nearest to the press and to the pointer. */
  onEnd: (from: string | null, to: string | null) => void
  /** Called for Escape. */
  onCancel: () => void
}

/** How far the pointer goes before a press becomes a drag. */
const THRESHOLD = 4
/** The strip along the edge of the view where a drag scrolls it, for a window that fills the screen. */
const EDGE = 12
/** Pixels a second for each pixel the pointer is past the start of that strip. */
const SPEED = 15
const TOP_SPEED = 1800

const clamp = (value: number, least: number, most: number): number =>
  Math.max(least, Math.min(value, most))

/** Where the list's content starts in the window. It moves as the list, or anything around it, scrolls. */
function originOf(list: HTMLElement): Point {
  const { left, top } = list.getBoundingClientRect()
  const scale = scaleOf(list)
  return {
    x: left + (list.clientLeft - list.scrollLeft) * scale.x,
    y: top + (list.clientTop - list.scrollTop) * scale.y,
  }
}

interface Scrollers {
  readonly x: Element
  readonly y: Element
}

const scrollersOf = (list: HTMLElement): Scrollers => ({
  x: scrollerOf(list, 'x'),
  y: scrollerOf(list, 'y'),
})

/** What is in view of the list: each axis can scroll in an element of its own. */
function visibleOf({ x, y }: Scrollers): Box {
  const { left, right } = viewOf(x)
  const { bottom, top } = viewOf(y)
  return { bottom, left, right, top }
}

/** The pointer in the list's content, kept inside what the scrollers show of it. */
function locate(list: HTMLElement, view: Box, pointer: Point): Point {
  const origin = originOf(list)
  const scale = scaleOf(list)
  // Content that runs right to left goes on to the left of the origin.
  const isRtl = getComputedStyle(list).direction === 'rtl'
  const least = isRtl ? list.clientWidth - list.scrollWidth : 0
  const x = (clamp(pointer.x, view.left, view.right) - origin.x) / scale.x
  const y = (clamp(pointer.y, view.top, view.bottom) - origin.y) / scale.y
  return {
    x: clamp(x, least, least + Math.max(list.scrollWidth, list.clientWidth)),
    y: clamp(y, 0, Math.max(list.scrollHeight, list.clientHeight)),
  }
}

/** How fast the view scrolls along one axis. Only the way the pointer went, so a press near an edge stays put. */
function speedOf(at: number, from: number, start: number, end: number): number {
  if (at === from) return 0
  const past = at > from ? Math.max(at - (end - EDGE), 0) : Math.min(at - (start + EDGE), 0)
  return clamp(past * SPEED, -TOP_SPEED, TOP_SPEED)
}

const distance = (box: Box, { x, y }: Point): number =>
  Math.hypot(x - clamp(x, box.left, box.right), y - clamp(y, box.top, box.bottom))

/**
 * Dragging a box from the blank part of a list. A finger scrolls the list instead: it sends no mouse
 * events while it moves.
 */
export function useBoxDrag({ nodes, onSweep, onEnd, onCancel }: BoxDragOptions): {
  box: SelectionBoxRect | null
  /** Whether the button is held down since a press on blank space. */
  isPressed: boolean
  start: (event: React.MouseEvent<HTMLElement>) => void
} {
  const [press, setPress] = React.useState<Press | null>(null)
  const [box, setBox] = React.useState<SelectionBoxRect | null>(null)

  const sweep = React.useEffectEvent(onSweep)
  const end = React.useEffectEvent(onEnd)
  const cancel = React.useEffectEvent(onCancel)

  React.useEffect(() => {
    if (!press) return
    const { list, start } = press
    const scrollers = scrollersOf(list)
    // Where each item is in the list's content. One that a long list takes out of the page as it
    // scrolls keeps its place, and stays selected.
    const boxes = new Map<string, Box>()
    let { pointer } = press
    let at = start
    let isDragging = false
    let touched: string[] = []
    let frame = 0
    let time = 0
    let drawnFrom = originOf(list)

    const draw = (): void => {
      const origin = originOf(list)
      const scale = scaleOf(list)
      drawnFrom = origin
      at = locate(list, visibleOf(scrollers), pointer)
      const area = {
        bottom: Math.max(at.y, start.y),
        left: Math.min(at.x, start.x),
        right: Math.max(at.x, start.x),
        top: Math.min(at.y, start.y),
      }
      for (const [id, node] of nodes.current) {
        const item = node.getBoundingClientRect()
        boxes.set(id, {
          bottom: (item.bottom - origin.y) / scale.y,
          left: (item.left - origin.x) / scale.x,
          right: (item.right - origin.x) / scale.x,
          top: (item.top - origin.y) / scale.y,
        })
      }
      touched = [...boxes].flatMap(([id, item]) => {
        const isTouched =
          item.left < area.right &&
          item.right > area.left &&
          item.top < area.bottom &&
          item.bottom > area.top
        return isTouched ? [id] : []
      })
      setBox({
        height: area.bottom - area.top,
        width: area.right - area.left,
        x: area.left,
        y: area.top,
      })
      sweep(new Set(touched))
    }
    const nearestTo = (point: Point): string | null => {
      const distances = touched.map(id => {
        const item = boxes.get(id)
        return item ? distance(item, point) : Infinity
      })
      return touched[distances.indexOf(Math.min(...distances))] ?? null
    }

    // The box follows the content, whether the drag scrolls it or a wheel does.
    const follow = (now: number): void => {
      const view = visibleOf(scrollers)
      const seconds = Math.min(now - time, 50) / 1000
      time = now
      const left = speedOf(pointer.x, press.pointer.x, view.left, view.right) * seconds
      const top = speedOf(pointer.y, press.pointer.y, view.top, view.bottom) * seconds
      if (left !== 0) scrollers.x.scrollBy({ behavior: 'instant', left })
      if (top !== 0) scrollers.y.scrollBy({ behavior: 'instant', top })
      const origin = originOf(list)
      const hasMoved = origin.x !== drawnFrom.x || origin.y !== drawnFrom.y
      // A long list draws the rows it scrolled to only after it scrolled.
      const hasMore = [...nodes.current.keys()].some(id => !boxes.has(id))
      if (hasMoved || hasMore) draw()
      frame = requestAnimationFrame(follow)
    }

    const stop = (): void => {
      setPress(null)
      setBox(null)
    }
    const finish = (): void => {
      if (isDragging) end(nearestTo(start), nearestTo(at))
      stop()
    }
    const onUp = (event: MouseEvent): void => {
      if (event.button === 0) finish()
    }
    const onMove = (event: MouseEvent): void => {
      // The button came up where the page could not see it.
      if (event.buttons % 2 === 0) return finish()
      pointer = { x: event.clientX, y: event.clientY }
      if (!isDragging) {
        const { x, y } = press.pointer
        if (Math.hypot(pointer.x - x, pointer.y - y) < THRESHOLD) return
        isDragging = true
        time = performance.now()
        frame = requestAnimationFrame(follow)
      }
      draw()
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape' || !isDragging) return
      // Escape ends the drag, not the dialog or the window the list is in.
      event.preventDefault()
      event.stopPropagation()
      cancel()
      stop()
    }

    document.addEventListener('mousemove', onMove)
    document.addEventListener('mouseup', onUp)
    document.addEventListener('keydown', onKeyDown, true)
    window.addEventListener('blur', finish)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('mousemove', onMove)
      document.removeEventListener('mouseup', onUp)
      document.removeEventListener('keydown', onKeyDown, true)
      window.removeEventListener('blur', finish)
    }
  }, [nodes, press])

  return {
    box,
    isPressed: press !== null,
    start: ({ clientX, clientY, currentTarget }) => {
      const pointer = { x: clientX, y: clientY }
      const view = visibleOf(scrollersOf(currentTarget))
      setPress({ list: currentTarget, pointer, start: locate(currentTarget, view, pointer) })
    },
  }
}
