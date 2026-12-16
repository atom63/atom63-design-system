'use client'

import { type MeterTone, type MeterValueTone, meterContract } from '@atom63/ui-foundation'
import { Meter as MeterPrimitive } from '@base-ui/react/meter'
import type * as React from 'react'

import { cn } from '../../lib/cn'

/* Meter — a measured amount within a known range (Base UI Meter): storage used, a
   quota, a battery level. It is not Progress: a meter sits at a level and has no
   unknown amount and no "done". It composes Progress's look (the a63-Progress-*
   parts and recipe), so the two read as one family of rails; the a63-Meter-*
   classes name the parts for callers. Renders its default Track+Indicator when
   given no children. */
export type MeterProps = MeterPrimitive.Root.Props & {
  /**
   * The indicator's colour. `neutral` (the default) is the primary text colour on a
   * muted track; `accent` is the brand primary, for a meter that is one of the view's
   * accent cues.
   */
  tone?: MeterTone
}

export function Meter({
  className,
  children,
  tone = meterContract.defaultTone,
  ...props
}: MeterProps): React.ReactElement {
  return (
    <MeterPrimitive.Root
      className={cn('a63-Progress a63-Meter', className)}
      data-slot="meter"
      data-tone={tone}
      {...props}
    >
      {children ?? (
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      )}
    </MeterPrimitive.Root>
  )
}

export function MeterLabel({
  className,
  ...props
}: MeterPrimitive.Label.Props): React.ReactElement {
  return (
    <MeterPrimitive.Label
      className={cn('a63-Progress-label a63-Meter-label', className)}
      data-slot="meter-label"
      {...props}
    />
  )
}

export function MeterTrack({
  className,
  ...props
}: MeterPrimitive.Track.Props): React.ReactElement {
  return (
    <MeterPrimitive.Track
      className={cn('a63-Progress-track a63-Meter-track', className)}
      data-slot="meter-track"
      {...props}
    />
  )
}

export function MeterIndicator({
  className,
  ...props
}: MeterPrimitive.Indicator.Props): React.ReactElement {
  return (
    <MeterPrimitive.Indicator
      className={cn('a63-Progress-indicator a63-Meter-indicator', className)}
      data-slot="meter-indicator"
      {...props}
    />
  )
}

export type MeterValueProps = MeterPrimitive.Value.Props & {
  /** `muted` rests the value in the secondary text color, for a quiet amount beside the rail. @default 'neutral' */
  tone?: MeterValueTone
}

export function MeterValue({
  className,
  tone = meterContract.defaultValueTone,
  ...props
}: MeterValueProps): React.ReactElement {
  return (
    <MeterPrimitive.Value
      className={cn('a63-Progress-value a63-Meter-value', className)}
      data-slot="meter-value"
      data-tone={tone}
      {...props}
    />
  )
}

export { MeterPrimitive }
