import { MOTION_DURATION_MS, MOTION_EASE } from '@atom63/styles/motion'

import { MOTION_CURVES } from './component-motion/curves.generated'

export const ATOM63_MOTION_EASE = MOTION_CURVES.expoOut
const [x1, y1, x2, y2] = ATOM63_MOTION_EASE
export const ATOM63_MOTION_EASE_CSS = `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})` as const
// The overlay curve and duration are the public motion tokens (packages/design/tokens/motion).
export const ATOM63_OVERLAY_MOTION_EASE = MOTION_EASE.overlay
export const ATOM63_OVERLAY_MOTION_DURATION_MS = MOTION_DURATION_MS.overlay
export const ATOM63_OVERLAY_MOTION_DURATION_CSS = 'var(--a63-motion-duration-overlay)'
export const ATOM63_OVERLAY_MOTION_EASE_CSS = 'var(--a63-motion-ease-overlay)'

export const ATOM63_FLYOUT_TRANSITION = {
  duration: ATOM63_OVERLAY_MOTION_DURATION_MS / 1000,
  ease: ATOM63_OVERLAY_MOTION_EASE,
} as const

export const ATOM63_FLYOUT_TRANSITION_CSS = {
  duration: ATOM63_OVERLAY_MOTION_DURATION_CSS,
  durationMs: ATOM63_OVERLAY_MOTION_DURATION_MS,
  easing: ATOM63_OVERLAY_MOTION_EASE_CSS,
} as const
