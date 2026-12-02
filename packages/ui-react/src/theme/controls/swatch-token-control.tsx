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
      className={cn('flex flex-wrap items-center gap-2.5 p-1', className)}
      data-slot="swatch-token-control"
      role="radiogroup"
    >
      {options.map(option => (
        <label className="relative flex" data-slot="swatch-option" key={option.id}>
          <input
            aria-label={option.name}
            checked={option.id === value}
            className="peer absolute inset-0 m-0 cursor-pointer appearance-none rounded-full"
            name={name}
            onChange={() => onChange(option.id)}
            type="radio"
            value={option.id}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none block size-6 rounded-full ring-1 ring-[var(--a63-border-subtle)] outline-offset-2 transition-[outline-color,transform] duration-150 ease-out ring-inset peer-checked:outline-2 peer-checked:outline-[var(--a63-action-neutral)] peer-checked:outline-solid peer-hover:scale-105 peer-focus-visible:outline-2 peer-focus-visible:outline-(--a63-focus-ring) peer-focus-visible:outline-solid motion-reduce:transition-none motion-reduce:peer-hover:scale-100"
            data-slot="swatch"
            style={{ background: swatch(option.id) }}
          />
        </label>
      ))}
    </div>
  )
}
