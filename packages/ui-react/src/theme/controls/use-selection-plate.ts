'use client'

import * as React from 'react'

interface PlateBox {
  height: number
  left: number
  top: number
  width: number
}

/*
 * useSelectionPlate — the box of the chosen cell inside a tray, so a plate can sit behind it and
 * slide to the next one, across rows too. It returns null until the cell is measured (or when no
 * cell is chosen): the plate stays hidden and never slides in on mount.
 */
export function useSelectionPlate<T extends HTMLElement>(
  cellSelector: string,
  selectedIndex: number,
  count: number
): { ref: React.RefObject<T | null>; style: React.CSSProperties | null } {
  const ref = React.useRef<T>(null)
  const [box, setBox] = React.useState<PlateBox | null>(null)

  React.useLayoutEffect(() => {
    const tray = ref.current
    const cell = tray?.querySelectorAll<HTMLElement>(cellSelector)[selectedIndex]
    if (!tray || !cell) {
      setBox(null)
      return
    }
    // Layout offsets, not client rects: a pressed card's scale must not shrink the plate.
    const measure = () => {
      const next = {
        height: cell.offsetHeight,
        left: cell.offsetLeft,
        top: cell.offsetTop,
        width: cell.offsetWidth,
      }
      setBox(current =>
        current?.left === next.left &&
        current.top === next.top &&
        current.width === next.width &&
        current.height === next.height
          ? current
          : next
      )
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(tray)
    observer.observe(cell)
    return () => observer.disconnect()
  }, [cellSelector, count, selectedIndex])

  const style = box
    ? ({
        '--selection-plate-height': `${box.height}px`,
        '--selection-plate-left': `${box.left}px`,
        '--selection-plate-top': `${box.top}px`,
        '--selection-plate-width': `${box.width}px`,
      } as React.CSSProperties)
    : null
  return { ref, style }
}
