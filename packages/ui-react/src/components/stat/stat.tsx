import { type StatDirection, type StatTone, statContract } from '@atom63/ui-foundation'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../../lib/cn'

export interface StatChange {
  /** Which way the figure moved; it picks the arrow. */
  direction: StatDirection
  /** The change with its sign, such as `"+12.4%"` or `"−3 orders"`. */
  text: string
  /**
   * Whether the change is good news: `positive` (success colour), `negative`
   * (danger colour) or `neutral` (the default, secondary text). Set it apart
   * from the direction: a rising cost goes up and is `negative`.
   */
  tone?: StatTone
}

export type StatProps = Omit<React.ComponentProps<'dl'>, 'children'> & {
  label: React.ReactNode
  /** The figure, already formatted, such as `"$48,210"`. */
  value: React.ReactNode
  /** The change against an earlier period. */
  change?: StatChange
  /** What the change compares with, such as `"vs last month"`. */
  comparison?: React.ReactNode
  /** Replaces the direction arrow, for a product with its own icon set. */
  icon?: React.ReactNode
}

/*
 * A key figure on a dashboard: a label, the value in a large tabular figure
 * and, optionally, its change against an earlier period with the comparison
 * after it. It renders a description list (the label is the term, the value
 * and the change its definitions) and draws no surface: put each Stat in a
 * Card, and a row of them in a grid. The change's direction picks the arrow and
 * its tone the colour, separately; its text carries the sign, so neither the
 * arrow nor the colour is the only cue. For a money amount at display size
 * with a raised fraction, use Amount; for a trend over time, Chart.
 */
export function Stat({
  change,
  className,
  comparison,
  icon,
  label,
  value,
  ...props
}: StatProps): React.ReactElement {
  const Arrow = change?.direction === 'down' ? ArrowDownRight : ArrowUpRight
  return (
    <dl className={cn('a63-Stat', className)} data-slot="stat" {...props}>
      <dt className="a63-Stat-label" data-slot="stat-label">
        {label}
      </dt>
      <dd className="a63-Stat-value" data-slot="stat-value">
        {value}
      </dd>
      {change ? (
        <dd
          className="a63-Stat-change"
          data-direction={change.direction}
          data-slot="stat-change"
          data-tone={change.tone ?? statContract.defaultTone}
        >
          <span aria-hidden className="a63-Stat-icon">
            {icon ?? <Arrow />}
          </span>
          <span>{change.text}</span>
          {comparison ? (
            <span className="a63-Stat-comparison" data-slot="stat-comparison">
              {comparison}
            </span>
          ) : null}
        </dd>
      ) : null}
    </dl>
  )
}
