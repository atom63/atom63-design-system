'use client'

import { useId, useRef, useState } from 'react'
import type * as React from 'react'
import { cn } from '../../lib/cn'
import type { PersonalizationOption } from '../core/types'

export interface ColorRailControlProps<T extends string> {
  className?: string
  /** Words under the two ends of the rail, for a rail that runs from one quality to another (`['Cool', 'Warm']`). */
  ends?: readonly [string, string]
  /** The group's accessible name, for example the section title it sits under. */
  label?: string
  onChange: (value: T) => void
  options: readonly PersonalizationOption<T>[]
  /** Resolve an option id to its colour; a gradient paints the bead but tints nothing. */
  swatch: (id: T) => string
  value: T
}

const isGradient = (paint: string) => paint.includes('gradient(')

/* Where a pointer sits along the line through the first and last bead, from 0 to 1 in reading order. */
function railFraction(track: HTMLElement, clientX: number): number {
  const rect = track.getBoundingClientRect()
  const cap = rect.height / 2
  const span = Math.max(1, rect.width - 2 * cap)
  const fraction = Math.min(1, Math.max(0, (clientX - rect.left - cap) / span))
  return getComputedStyle(track).direction === 'rtl' ? 1 - fraction : fraction
}

/*
 * ColorRailControl — a choice of colours as beads on a rail sunk into the panel, with a
 * glass lens that rests on the chosen bead. Each bead is a native radio, so arrow keys move
 * the choice and the option name is its accessible name. The lens can be dragged along the
 * rail; it magnifies the beads it passes and snaps to the nearest when let go. Retro and
 * Terminal draw the lens and the beads as squares.
 */
export function ColorRailControl<T extends string>({
  className,
  ends,
  label,
  onChange,
  options,
  swatch,
  value,
}: ColorRailControlProps<T>): React.ReactElement {
  const name = useId()
  const count = options.length
  const last = Math.max(1, count - 1)
  const selected = Math.max(
    0,
    options.findIndex(option => option.id === value)
  )
  const [drag, setDrag] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const pointer = useRef<{ id: number; x: number; moved: boolean } | null>(null)
  const radios = useRef<(HTMLInputElement | null)[]>([])
  // How far the last choice moved the lens, in thirds of the rail: a long hop squashes it more.
  const [hop, setHop] = useState({ from: selected, travel: 0 })
  if (hop.from !== selected) {
    setHop({ from: selected, travel: Math.min(1, Math.abs(selected - hop.from) / 3) })
  }
  const travel = hop.travel

  const at = drag ?? selected / last
  const nearest = (fraction: number) => Math.round(fraction * last)
  const shown = drag === null ? selected : nearest(drag)
  const paint = (index: number) => swatch(options[index].id)
  const colour = (index: number) => (isGradient(paint(index)) ? undefined : paint(index))
  const threadStops = options.map((_, index) => colour(index) ?? 'transparent')

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    pointer.current = { id: event.pointerId, x: event.clientX, moved: false }
  }
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const track = event.currentTarget
    const press = pointer.current
    if (!press) {
      setHover(nearest(railFraction(track, event.clientX)))
      return
    }
    if (!press.moved && Math.abs(event.clientX - press.x) < 3) return
    if (!press.moved) {
      press.moved = true
      track.setPointerCapture(press.id)
    }
    setDrag(railFraction(track, event.clientX))
  }
  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const press = pointer.current
    pointer.current = null
    if (!press?.moved) return
    const index = nearest(railFraction(event.currentTarget, event.clientX))
    setDrag(null)
    // Keyboard focus follows the drag, so the arrow keys carry on from where the lens landed.
    radios.current[index]?.focus({ preventScroll: true })
    if (index !== selected) onChange(options[index].id)
  }
  const onPointerCancel = () => {
    pointer.current = null
    setDrag(null)
  }

  return (
    <div className={cn('min-w-0', className)} data-slot="color-rail">
      <div
        className="a63-color-rail-track"
        data-dragging={drag === null ? undefined : ''}
        data-hovering={hover === null ? undefined : ''}
        data-slot="color-rail-track"
        onLostPointerCapture={onPointerCancel}
        onPointerCancel={onPointerCancel}
        onPointerDown={onPointerDown}
        onPointerLeave={() => setHover(null)}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        style={
          {
            '--a63-color-rail-count': count,
            '--a63-color-rail-at': at,
            '--a63-color-rail-hover': (hover ?? selected) / last,
            '--a63-color-rail-selected': colour(shown) ?? 'var(--a63-text-secondary)',
            '--a63-color-rail-thread': `linear-gradient(to right, ${threadStops.join(', ')})`,
            '--a63-color-rail-thread-rtl': `linear-gradient(to left, ${threadStops.join(', ')})`,
            '--a63-color-rail-travel': travel,
          } as React.CSSProperties
        }
      >
        <span aria-hidden="true" data-part="thread" />
        <span aria-hidden="true" data-part="ghost-track">
          <span data-part="ghost" />
        </span>
        <div aria-label={label} data-part="beads" role="radiogroup">
          {options.map((option, index) => (
            <label
              data-part="bead-option"
              key={option.id}
              style={{ '--a63-color-rail-index': index } as React.CSSProperties}
            >
              <input
                aria-label={option.name}
                checked={option.id === value}
                name={name}
                onChange={() => onChange(option.id)}
                ref={element => {
                  radios.current[index] = element
                }}
                type="radio"
                value={option.id}
              />
              <span
                aria-hidden="true"
                data-part="bead"
                style={
                  {
                    '--a63-color-rail-bead': colour(index) ?? 'var(--a63-text-secondary)',
                    ...(isGradient(paint(index)) ? { background: paint(index) } : {}),
                  } as React.CSSProperties
                }
              />
            </label>
          ))}
        </div>
        <span aria-hidden="true" data-part="lens-track">
          <span data-part="caustic" />
          <span data-part="lens" key={selected} />
        </span>
      </div>
      {ends ? (
        <div aria-hidden="true" className="a63-color-rail-ends" data-slot="color-rail-ends">
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </div>
      ) : null}
    </div>
  )
}

export interface ColorRangeControlProps {
  className?: string
  /** The colour at the start of the channel (the setting at its minimum). */
  from: string
  /** The accessible name of the slider. */
  label: string
  max?: number
  min?: number
  onChange: (value: number) => void
  /** The colour at the end of the channel (the setting at its maximum). */
  to: string
  value: number
  /** How a screen reader reads the value; defaults to the number. */
  valueText?: string
}

/*
 * ColorRangeControl — a slim channel lit from one colour to another, with a small lens that
 * holds their mix at the current value. A native range input under it carries the pointer,
 * the keyboard and the accessible value. Retro and Terminal draw the knob square.
 */
export function ColorRangeControl({
  className,
  from,
  label,
  max = 100,
  min = 0,
  onChange,
  to,
  value,
  valueText,
}: ColorRangeControlProps): React.ReactElement {
  const fraction = max === min ? 0 : (Math.min(max, Math.max(min, value)) - min) / (max - min)
  return (
    <div
      className={cn('a63-color-range', className)}
      data-slot="color-range"
      style={
        {
          '--a63-color-range-at': fraction,
          '--a63-color-range-from': from,
          '--a63-color-range-to': to,
        } as React.CSSProperties
      }
    >
      <span aria-hidden="true" data-part="channel" />
      <span aria-hidden="true" data-part="knob-track">
        <span data-part="knob">
          <span data-part="bead" />
          <span data-part="lens" />
        </span>
      </span>
      <input
        aria-label={label}
        aria-valuetext={valueText}
        max={max}
        min={min}
        onChange={event => onChange(Number(event.currentTarget.value))}
        type="range"
        value={value}
      />
    </div>
  )
}
