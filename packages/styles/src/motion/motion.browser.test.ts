import { describe, expect, it } from 'vitest'

import {
  MOTION_DURATION_MS,
  MOTION_EASE,
  MOTION_REDUCED,
  MOTION_SPRING,
  MOTION_TRANSITION,
  motionTransition,
} from '../../generated/motion.js'
import springSource from '../../../design/tokens/motion/springs.json'

describe('@atom63/styles/motion', () => {
  it('has a Motion spring for every spring in springs.json', () => {
    for (const [name, { duration, bounce }] of Object.entries(springSource.springs)) {
      expect(MOTION_SPRING[name as keyof typeof MOTION_SPRING]).toEqual({
        type: 'spring',
        visualDuration: duration,
        bounce,
      })
    }
  })

  it('builds the transitions from the public durations and curves', () => {
    expect(MOTION_TRANSITION.normal).toEqual({
      duration: MOTION_DURATION_MS.normal / 1000,
      ease: MOTION_EASE.standard,
    })
    expect(MOTION_TRANSITION.overlay).toEqual({
      duration: MOTION_DURATION_MS.overlay / 1000,
      ease: MOTION_EASE.overlay,
    })
  })

  it('swaps in no movement under reduced motion', () => {
    expect(motionTransition(MOTION_SPRING.snappy, true)).toBe(MOTION_REDUCED)
    expect(motionTransition(MOTION_SPRING.snappy, false)).toBe(MOTION_SPRING.snappy)
    expect(motionTransition(MOTION_SPRING.snappy, null)).toBe(MOTION_SPRING.snappy)
  })
})
