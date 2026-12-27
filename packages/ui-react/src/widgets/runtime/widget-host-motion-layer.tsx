'use client'

import { type HTMLMotionProps, motion } from 'motion/react'
import { useState } from 'react'

/**
 * A crossfade layer that hints `will-change` only while it animates.
 *
 * A resting `will-change: opacity` (or `filter`) makes the layer an isolated
 * group, and a blend mode inside an isolated group composites against that
 * group's transparent backdrop instead of the card face. Muted ink drawn with
 * `mix-blend-mode: plus-lighter` (`text-weather-muted`, `text-on-media-muted`)
 * then reads as plain translucent white. Holding the hint only for the length
 * of the animation keeps the compositing benefit while the layer fades and
 * leaves the resting layer flat, like the resting `filter: none`.
 */
export function WidgetHostMotionLayer({
  hint,
  style,
  ...props
}: Omit<HTMLMotionProps<'div'>, 'onAnimationComplete' | 'onAnimationStart'> & {
  /** The `will-change` value to hold while the layer animates; none when reduced. */
  hint: string | undefined
}) {
  const [animating, setAnimating] = useState(false)

  return (
    <motion.div
      {...props}
      onAnimationComplete={() => setAnimating(false)}
      onAnimationStart={() => setAnimating(true)}
      style={{ ...style, willChange: animating ? hint : undefined }}
    />
  )
}
