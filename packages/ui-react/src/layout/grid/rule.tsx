'use client'

import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '../../lib/cn'
import { containerFrameClassName, containerMaxWidthStyles } from '../max-width'
import { useGridChrome } from './chrome'
import { GridCrosshair } from './crosshair'

export interface GridRuleProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /**
   * Stretch the hairline across the full scrollport width (crosshairs still sit on the rails).
   * @default false
   */
  bleed?: boolean
  /**
   * Sparkle marks at each rail intersection. Defaults to {@link GridChrome} context, else true.
   */
  crosshairs?: boolean
}

/**
 * Horizontal section hairline. Optional sparkle crosshairs where it meets the start and end rails.
 */
export function GridRule({
  bleed = false,
  className,
  crosshairs: crosshairsProp,
  ...props
}: GridRuleProps) {
  const chrome = useGridChrome()
  const crosshairs = crosshairsProp ?? chrome?.crosshairs ?? true
  const maxWidth = chrome?.maxWidth ?? 'default'

  return (
    <div aria-hidden className={cn('a63-GridRule', className)} data-slot="grid-rule" {...props}>
      <div
        className={cn(
          'a63-GridRule-line',
          bleed ? null : cn('mx-auto w-full', containerMaxWidthStyles[maxWidth])
        )}
        data-slot="grid-rule-line"
      />
      {crosshairs ? (
        <div
          className={cn('a63-GridRule-crosshairs', containerFrameClassName(maxWidth))}
          data-slot="grid-rule-crosshairs"
        >
          {/* Each sparkle is centred on the midline of the rail's hairline, at either end. */}
          <GridCrosshair className="a63-GridRule-crosshair-start" />
          <GridCrosshair className="a63-GridRule-crosshair-end" />
        </div>
      ) : null}
    </div>
  )
}
