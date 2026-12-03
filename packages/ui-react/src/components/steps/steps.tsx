'use client'

import {
  type StepState,
  type StepsTone,
  type StepsVariant,
  stepsContract,
} from '@atom63/ui-foundation'
import { Check } from 'lucide-react'
import type * as React from 'react'

import { useUILabels } from '../../labels'
import { cn } from '../../lib/cn'

export type StepsItem = {
  /** The step's name. The `labelled` variant shows it; `segments` gives it to screen readers. */
  label: React.ReactNode
  state: StepState
}

export type StepsProps = Omit<React.ComponentProps<'ol'>, 'children'> & {
  /** The steps in order. At most one should be `current`. */
  steps: readonly StepsItem[]
  /** `segments` (default): one equal bar per step, for a list row. `labelled`: a numbered marker and a label per step, for a header. */
  variant?: StepsVariant
  /** `neutral` (default) or `accent`, when the current step is one of the view's accent cues. */
  tone?: StepsTone
  /** Replaces the check in a done step's marker (lucide Check by default). */
  doneIcon?: React.ReactNode
}

/**
 * Where a task stands in a short, fixed sequence of steps: which are done, which one is current
 * and which are still to do. For a continuous amount, use Progress; for steps the user moves
 * between, use Tabs.
 */
export function Steps({
  'aria-label': ariaLabel,
  className,
  doneIcon,
  steps,
  tone = stepsContract.defaultTone,
  variant = stepsContract.defaultVariant,
  ...props
}: StepsProps): React.ReactElement {
  const labels = useUILabels()
  const current = steps.findIndex(step => step.state === 'current')
  const reached = current === -1 ? steps.filter(step => step.state === 'done').length - 1 : current
  const labelled = variant === 'labelled'

  return (
    <ol
      aria-label={ariaLabel ?? labels.stepOf(Math.max(reached, 0), steps.length)}
      className={cn('a63-Steps', className)}
      data-slot="steps"
      data-tone={tone}
      data-variant={variant}
      {...props}
    >
      {steps.map((step, index) => (
        <li
          aria-current={step.state === 'current' ? 'step' : undefined}
          className="a63-Steps-item"
          data-slot="steps-item"
          data-state={step.state}
          // The steps are a fixed sequence: their order is their identity.
          key={index}
        >
          {labelled ? (
            <span aria-hidden className="a63-Steps-marker" data-slot="steps-marker">
              {step.state === 'done' ? (doneIcon ?? <Check />) : index + 1}
            </span>
          ) : (
            <span aria-hidden className="a63-Steps-segment" data-slot="steps-segment" />
          )}
          <span
            className={cn('a63-Steps-label', !labelled && 'a63-Steps-sr-only')}
            data-slot="steps-label"
          >
            {step.label}
            {step.state === 'done' ? (
              <span className="a63-Steps-sr-only">, {labels.stepDone}</span>
            ) : null}
          </span>
        </li>
      ))}
    </ol>
  )
}
