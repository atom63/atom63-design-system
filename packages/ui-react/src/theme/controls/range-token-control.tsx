'use client'

import type * as React from 'react'
import { Slider } from '../../components/slider'

export interface RangeTokenControlProps {
  label: string
  max?: number
  min?: number
  onChange: (value: number) => void
  value: number
}

/*
 * RangeTokenControl — a labelled percentage slider (surfaceTint). Reads the DS
 * Slider primitive; shows "Off" at the minimum.
 */
export function RangeTokenControl({
  label,
  max = 100,
  min = 0,
  onChange,
  value,
}: RangeTokenControlProps): React.ReactElement {
  const valueLabel = value === min ? 'Off' : `${value}%`
  return (
    <div
      className="a63-AppearanceSection a63-RangeTokenControl flex min-w-0 flex-col"
      data-slot="range-token-control"
    >
      <div className="a63-AppearanceSection-header flex items-center justify-between">
        <span className="a63-AppearanceSection-title">{label}</span>
        <span className="a63-AppearanceSection-value a63-RangeTokenControl-value text-end">
          {valueLabel}
        </span>
      </div>
      <Slider aria-label={label} max={max} min={min} onValueChange={onChange} value={value} />
    </div>
  )
}
