import { MOTION_DURATION_MS, MOTION_EASE } from '@atom63/styles/motion'
import { describe, expect, it } from 'vitest'

import { ATOM63_OVERLAY_MOTION_DURATION_MS, ATOM63_OVERLAY_MOTION_EASE } from './motion'

describe('overlay motion constants', () => {
  it('match the public motion tokens', () => {
    expect(ATOM63_OVERLAY_MOTION_DURATION_MS).toBe(MOTION_DURATION_MS.overlay)
    expect([...ATOM63_OVERLAY_MOTION_EASE]).toEqual([...MOTION_EASE.overlay])
  })
})
