'use client'

import * as React from 'react'

export type AppViewResizeSide = 'panel' | 'aside'

export interface AppViewResizeBounds {
  min: number
  max: number
}

type Widths = Partial<Record<AppViewResizeSide, number>>

const KEY_STEP = 16
const KEY_STEP_LARGE = 64

function readStored(storageKey: string | undefined): Widths {
  if (!storageKey || typeof window === 'undefined') {
    return {}
  }
  try {
    const parsed = JSON.parse(window.localStorage.getItem(storageKey) ?? '{}') as Widths
    const widths: Widths = {}
    for (const side of ['panel', 'aside'] as const) {
      if (typeof parsed[side] === 'number' && Number.isFinite(parsed[side])) {
        widths[side] = parsed[side]
      }
    }
    return widths
  } catch {
    return {}
  }
}

/**
 * The dragged widths of a resizable AppView, in CSS pixels, clamped to their
 * bounds and remembered under `storageKey` when one is given. A side with no
 * entry keeps its CSS width (the panelWidth / asideWidth prop or the default).
 */
export function useAppViewWidths(
  storageKey: string | undefined,
  bounds: Record<AppViewResizeSide, AppViewResizeBounds>,
  onResize?: (side: AppViewResizeSide, width: number) => void
) {
  const [widths, setWidths] = React.useState<Widths>({})

  // Read after mount, so the server render and the first client render agree.
  React.useEffect(() => {
    setWidths(readStored(storageKey))
  }, [storageKey])

  const setWidth = React.useCallback(
    (side: AppViewResizeSide, width: number | undefined) => {
      setWidths(current => {
        const next = { ...current }
        if (width === undefined) {
          delete next[side]
        } else {
          next[side] = Math.round(Math.min(bounds[side].max, Math.max(bounds[side].min, width)))
          onResize?.(side, next[side])
        }
        if (storageKey) {
          try {
            window.localStorage.setItem(storageKey, JSON.stringify(next))
          } catch {
            // Storage can be refused; the width then lasts for the visit.
          }
        }
        return next
      })
    },
    [bounds, onResize, storageKey]
  )

  return { widths, setWidth }
}

export interface AppViewResizeHandleProps {
  side: AppViewResizeSide
  label: string
  controls: string
  bounds: AppViewResizeBounds
  /** The column's current width; measured from the column when no width was dragged. */
  width: number | undefined
  columnRef: React.RefObject<HTMLElement | null>
  onWidthChange: (width: number | undefined) => void
}

/*
 * The edge between a column and the main region: a vertical separator people
 * drag, or focus and move with the arrow keys (Shift for larger steps, Home and
 * End for the bounds). A double click returns the column to its default width.
 * The panel grows toward the inline end and the aside toward the inline start,
 * so both mirror in right-to-left layouts.
 */
export function AppViewResizeHandle({
  side,
  label,
  controls,
  bounds,
  width,
  columnRef,
  onWidthChange,
}: AppViewResizeHandleProps): React.ReactElement {
  const drag = React.useRef<{ startX: number; startWidth: number; sign: number } | null>(null)
  const [measured, setMeasured] = React.useState<number | undefined>(undefined)

  const currentWidth = (): number =>
    width ?? columnRef.current?.getBoundingClientRect().width ?? bounds.min

  // Report the measured width to assistive technology when nothing was dragged yet.
  React.useEffect(() => {
    if (width === undefined) {
      setMeasured(columnRef.current?.getBoundingClientRect().width)
    }
  }, [columnRef, width])

  const growSign = (element: HTMLElement): number => {
    const rtl = getComputedStyle(element).direction === 'rtl'
    const toEnd = side === 'panel' ? 1 : -1
    return rtl ? -toEnd : toEnd
  }

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return
    }
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      startX: event.clientX,
      startWidth: currentWidth(),
      sign: growSign(event.currentTarget),
    }
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) {
      return
    }
    const { startX, startWidth, sign } = drag.current
    onWidthChange(startWidth + (event.clientX - startX) * sign)
  }

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP
    const sign = growSign(event.currentTarget)
    let next: number | undefined
    if (event.key === 'ArrowRight') {
      next = currentWidth() + step * sign
    } else if (event.key === 'ArrowLeft') {
      next = currentWidth() - step * sign
    } else if (event.key === 'Home') {
      next = bounds.min
    } else if (event.key === 'End') {
      next = bounds.max
    } else {
      return
    }
    event.preventDefault()
    onWidthChange(next)
  }

  const value = Math.round(width ?? measured ?? bounds.min)

  return (
    // A focusable separator is an interactive widget (WAI-ARIA window splitter).
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      aria-controls={controls}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemax={bounds.max}
      aria-valuemin={bounds.min}
      aria-valuenow={value}
      className="a63-AppView-resize-handle"
      data-side={side}
      data-slot="app-view-resize-handle"
      onDoubleClick={() => onWidthChange(undefined)}
      onKeyDown={onKeyDown}
      onLostPointerCapture={() => {
        drag.current = null
      }}
      onPointerCancel={endDrag}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      role="separator"
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- the window splitter is focusable by design.
      tabIndex={0}
    />
  )
}
