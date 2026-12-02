'use client'

import type * as React from 'react'
import { Slider } from '../../components/slider'
import { cn } from '../../lib/cn'
import type { PersonalizationOption } from '../core/types'

export interface ColorSliderControlProps<T extends string> {
  className?: string
  /** Words under the two ends of the slider, for a scale that runs from one quality to another (`['Cool', 'Warm']`). */
  ends?: readonly [string, string]
  /** The slider's accessible name, for example the section title it sits under. */
  label?: string
  onChange: (value: T) => void
  options: readonly PersonalizationOption<T>[]
  /** Resolve an option id to its colour. A gradient cannot sit in the track, so it shows as the secondary text colour there. */
  swatch: (id: T) => string
  value: T
}

const isGradient = (paint: string) => paint.includes('gradient(')

/*
 * ColorSliderControl — a choice among preset colours as a slider: the track is painted with
 * the options in order and the thumb, filled with the chosen colour, snaps from one to the
 * next. It is the system Slider, so pointer, keyboard and the accessible value come from
 * it; a screen reader reads the option name. Retro and Terminal draw the thumb square.
 */
export function ColorSliderControl<T extends string>({
  className,
  ends,
  label,
  onChange,
  options,
  swatch,
  value,
}: ColorSliderControlProps<T>): React.ReactElement {
  const last = Math.max(1, options.length - 1)
  const selected = Math.max(
    0,
    options.findIndex(option => option.id === value)
  )
  const colour = (index: number) => {
    const paint = swatch(options[index].id)
    return isGradient(paint) ? 'var(--a63-text-secondary)' : paint
  }
  const stops = options.map((_, index) => `${colour(index)} ${(index / last) * 100}%`).join(', ')

  return (
    <div
      className={cn('a63-ColorSlider', className)}
      data-slot="color-slider"
      style={
        {
          '--a63-color-slider-track': `linear-gradient(to right in oklch, ${stops})`,
          '--a63-color-slider-track-rtl': `linear-gradient(to left in oklch, ${stops})`,
          '--a63-color-slider-thumb': colour(selected),
        } as React.CSSProperties
      }
    >
      <Slider
        aria-label={label}
        getThumbAriaValueText={index => options[index]?.name ?? ''}
        max={last}
        min={0}
        onValueChange={index => {
          const next = options[index]
          if (next && index !== selected) onChange(next.id)
        }}
        step={1}
        tone="neutral"
        value={selected}
      />
      {ends ? (
        <div aria-hidden="true" className="a63-ColorSlider-ends" data-slot="color-slider-ends">
          <span>{ends[0]}</span>
          <span>{ends[1]}</span>
        </div>
      ) : null}
    </div>
  )
}

export interface ColorRangeControlProps {
  className?: string
  /** The colour at the start of the track (the setting at its minimum). */
  from: string
  /** The accessible name of the slider. */
  label: string
  max?: number
  min?: number
  onChange: (value: number) => void
  /** The colour at the end of the track (the setting at its maximum). */
  to: string
  value: number
  /** How a screen reader reads the value; defaults to the number. */
  valueText?: string
}

/*
 * ColorRangeControl — a continuous setting between two colours as a slider: the track runs
 * from one colour to the other and the thumb holds their mix at the current value.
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
      className={cn('a63-ColorSlider', className)}
      data-slot="color-range"
      style={
        {
          '--a63-color-slider-track': `linear-gradient(to right in oklch, ${from}, ${to})`,
          '--a63-color-slider-track-rtl': `linear-gradient(to left in oklch, ${from}, ${to})`,
          '--a63-color-slider-thumb': `color-mix(in oklch, ${from} ${(1 - fraction) * 100}%, ${to})`,
        } as React.CSSProperties
      }
    >
      <Slider
        aria-label={label}
        getThumbAriaValueText={valueText === undefined ? undefined : () => valueText}
        max={max}
        min={min}
        onValueChange={onChange}
        tone="neutral"
        value={value}
      />
    </div>
  )
}
