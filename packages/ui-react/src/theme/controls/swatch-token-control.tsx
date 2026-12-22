'use client'

import { useId } from 'react'
import type * as React from 'react'
import { cn } from '../../lib/cn'
import type { PersonalizationOption } from '../core/types'

export interface SwatchTokenControlProps<T extends string> {
  className?: string
  /** The group's accessible name, for example the section title it sits under. */
  label?: string
  onChange: (value: T) => void
  options: readonly PersonalizationOption<T>[]
  /** Resolve an option id to a CSS color/gradient for its swatch. */
  swatch: (id: T) => string
  value: T
}

/*
 * SwatchTokenControl — a row of round color swatches. Each swatch is a native
 * radio (arrow keys move the choice, the option name is its accessible name);
 * the chosen one wears a neutral ring, and keyboard focus an outline ring.
 */
export function SwatchTokenControl<T extends string>({
  className,
  label,
  onChange,
  options,
  swatch,
  value,
}: SwatchTokenControlProps<T>): React.ReactElement {
  const name = useId()
  return (
    <div
      aria-label={label}
      className={cn('a63-SwatchTokenControl flex flex-wrap items-center', className)}
      data-slot="swatch-token-control"
      role="radiogroup"
    >
      {options.map(option => (
        <label
          className="a63-SwatchTokenControl-option relative flex"
          data-slot="swatch-option"
          key={option.id}
        >
          <input
            aria-label={option.name}
            checked={option.id === value}
            className="a63-SwatchTokenControl-input peer absolute inset-0 m-0 cursor-pointer appearance-none"
            name={name}
            onChange={() => onChange(option.id)}
            type="radio"
            value={option.id}
          />
          <span
            aria-hidden="true"
            className="a63-SwatchTokenControl-swatch pointer-events-none block"
            data-slot="swatch"
            style={{ background: swatch(option.id) }}
          />
        </label>
      ))}
    </div>
  )
}
