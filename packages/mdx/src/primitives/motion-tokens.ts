import { MDX_MOTION_MOTION } from '../lib/component-motion/mdx-motion.generated'

/**
 * The motion scale for the `motion` library (seconds, cubic-bezier points). Every value comes
 * from the system motion tokens through `packages/design/motion/component-motion.json`
 * (`mdx-motion`), so JS-driven prose motion runs on the same timing as CSS transitions.
 */
export const motionDurations = {
  fast: MDX_MOTION_MOTION.fast.duration,
  base: MDX_MOTION_MOTION.base.duration,
  slow: MDX_MOTION_MOTION.slow.duration,
} as const

export const motionEasings = {
  standard: MDX_MOTION_MOTION.base.ease,
  emphasized: MDX_MOTION_MOTION.emphasized.ease,
} as const

export type MotionSpeed = keyof typeof motionDurations
