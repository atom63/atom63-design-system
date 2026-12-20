import { describe, expect, it } from 'vitest'
import { motionDurations, motionEasings } from './motion-tokens'

describe('motion tokens', () => {
  it('steps fast, base and slow up in seconds', () => {
    expect(motionDurations.fast).toBeLessThan(motionDurations.base)
    expect(motionDurations.base).toBeLessThan(motionDurations.slow)
  })

  it('uses the system motion durations and curves', () => {
    expect(motionDurations).toEqual({ fast: 0.15, base: 0.25, slow: 0.5 })
    expect(motionEasings.standard).toEqual([0.2, 0, 0, 1])
    expect(motionEasings.emphasized).toEqual([0.3, 0, 0, 1])
  })
})
