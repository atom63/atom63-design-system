import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { prefersReducedMotion } from '../turn'

interface SpringOptions {
  damping: number
  stiffness: number
  /** The ends it cannot pass, and how much of its speed it keeps when it hits one. */
  stop?: { bounce: number; max: number; min: number }
  /** Close enough to rest. */
  rest: { distance: number; speed: number }
}

export interface Spring {
  /** Where it is now. */
  at: () => number
  /** Sends it somewhere, by its spring; at once under reduced motion. */
  to: (target: number) => void
}

const STEP = 0.004

/** A spring that calls `draw` on every frame it moves. It holds no state, so a turn renders nothing. */
export function useSpring(initial: number, options: SpringOptions, draw: () => void): Spring {
  const motion = useRef({ at: initial, frame: 0, target: initial, velocity: 0 })
  const latest = useRef({ draw, options })
  useLayoutEffect(() => {
    latest.current = { draw, options }
  })
  useEffect(() => () => cancelAnimationFrame(motion.current.frame), [])

  return useMemo<Spring>(
    () => ({
      at: () => motion.current.at,
      to: target => {
        const spring = motion.current
        spring.target = target
        cancelAnimationFrame(spring.frame)
        if (prefersReducedMotion()) {
          spring.at = target
          spring.velocity = 0
          latest.current.draw()
          return
        }
        let last = performance.now()
        const tick = (now: number) => {
          const { damping, rest, stiffness, stop } = latest.current.options
          let left = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
          last = now
          for (; left > 0; left -= STEP) {
            spring.velocity +=
              ((spring.target - spring.at) * stiffness - spring.velocity * damping) * STEP
            spring.at += spring.velocity * STEP
            if (stop && (spring.at > stop.max || spring.at < stop.min)) {
              spring.at = Math.min(stop.max, Math.max(stop.min, spring.at))
              spring.velocity *= -stop.bounce
            }
          }
          const settled =
            Math.abs(spring.target - spring.at) < rest.distance &&
            Math.abs(spring.velocity) < rest.speed
          if (settled) {
            spring.at = spring.target
            spring.velocity = 0
          }
          latest.current.draw()
          if (!settled) spring.frame = requestAnimationFrame(tick)
        }
        spring.frame = requestAnimationFrame(tick)
      },
    }),
    []
  )
}
