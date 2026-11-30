import {
  type SpotAspect,
  type SpotComposition,
  type SpotHue,
  type SpotPlate,
  spotContract,
} from '@atom63/ui-foundation'
import type * as React from 'react'

import { cn } from '../../lib/cn'

const defaultHues: readonly SpotHue[] = ['sky', 'amber', 'violet']

export type SpotProps = React.ComponentProps<'div'> & {
  /** How the shapes are arranged. */
  composition?: SpotComposition
  /** `square` for a phone step or an empty state, `wide` for a banner or a card header. */
  aspect?: SpotAspect
  /** `muted` sits the shapes on a soft plate; `none` lets them float on the surface below. */
  plate?: SpotPlate
  /** Up to three category hues, from the largest shape to the smallest. Missing ones repeat the first. */
  hues?: readonly SpotHue[]
}

/**
 * A small geometric illustration drawn from the category palette, for an
 * onboarding step, an empty state or a feature intro that has no artwork.
 * The shapes are decorative and hidden from assistive technology; children
 * render as a centred mark on a raised tile (an icon, a glyph). Use ArtPlate
 * for a real picture and EmptyMedia for a plain icon in an empty state.
 */
export function Spot({
  aspect = spotContract.defaultAspect,
  children,
  className,
  composition = spotContract.defaultComposition,
  hues = defaultHues,
  plate = spotContract.defaultPlate,
  ...props
}: SpotProps): React.ReactElement {
  const [first = defaultHues[0], second = first, third = first] = hues
  const shapeHues = [first, second, third, third]
  return (
    <div
      className={cn('a63-Spot', className)}
      data-aspect={aspect}
      data-composition={composition}
      data-plate={plate}
      data-slot="spot"
      {...props}
    >
      <div aria-hidden className="a63-Spot-shapes">
        {shapeHues.map((hue, index) => (
          <span
            className="a63-Spot-shape"
            data-hue={hue}
            data-shape={index + 1}
            data-slot="spot-shape"
            key={index}
          />
        ))}
      </div>
      {children == null ? null : (
        <div className="a63-Spot-mark" data-slot="spot-mark">
          {children}
        </div>
      )}
    </div>
  )
}

export type { SpotHue }
