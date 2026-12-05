/**
 * Public tokens to suggest for internal ones that have no public stand-in
 * (see `nearestPublicToken`): the value differs, so the rules name them as the
 * closest choice and never rewrite to them. Durations go to the nearest public
 * duration by milliseconds; the spacing steps go to Tailwind's `--spacing()`.
 */

const PUBLIC_DURATIONS = /** @type {const} */ ([
  ['--a63-motion-duration-instant', 0],
  ['--a63-motion-duration-fast', 150],
  ['--a63-motion-duration-normal', 250],
  ['--a63-motion-duration-slow', 500],
])

/** @param {number} ms */
const nearestDuration = ms =>
  PUBLIC_DURATIONS.reduce((best, step) =>
    Math.abs(step[1] - ms) < Math.abs(best[1] - ms) ? step : best
  )[0]

/** Hints that are not derived from a value. */
const FIXED = {
  '--duration-normal': '--a63-motion-duration-normal',
  '--duration-slow': '--a63-motion-duration-slow',
  '--duration-slower': '--a63-motion-duration-slow',
  '--duration-overlay': '--a63-motion-duration-overlay',
  '--duration-swipe-dismiss': '--a63-motion-duration-slow',
  '--a63-control-feedback-duration': '--a63-motion-duration-fast',
  '--a63-motion-control-feedback-duration': '--a63-motion-duration-fast',
  '--a63-control-feedback-ease': '--a63-motion-ease-standard',
  '--ease-fast': '--a63-motion-ease-standard',
  '--ease-inout': '--a63-motion-ease-standard',
  '--ease-pointtopoint': '--a63-motion-ease-standard',
  '--ease-soft': '--a63-motion-ease-standard',
  '--ease-scrim': '--a63-motion-ease-overlay',
  '--a63-motion-ease-scrim': '--a63-motion-ease-overlay',
  '--ease-spring': '--a63-motion-ease-emphasized',
  '--effect-shadow-2xs': '--a63-elevation-1',
  '--effect-shadow-xs': '--a63-elevation-1',
  '--effect-shadow-sm': '--a63-elevation-1',
  '--effect-shadow-md': '--a63-elevation-2',
  '--effect-shadow-lg': '--a63-elevation-3',
  '--effect-shadow-xl': '--a63-elevation-3',
  '--effect-shadow-2xl': '--a63-elevation-4',
  '--z-layer-header': '--a63-layer-sticky',
  '--z-layer-drawer': '--a63-layer-modal',
  '--z-layer-flyout': '--a63-layer-popover',
  '--z-layer-menu': '--a63-layer-popover',
  '--z-layer-overlay': '--a63-layer-overlay',
  '--a63-scrim': '--a63-overlay-backdrop',
}

/**
 * @param {Iterable<{ cssVar: string, value?: string }>} entries manifest entries
 * @param {Record<string, string>} nearestPublic the exact stand-ins, which win
 * @returns {Record<string, string>}
 */
export function publicHints(entries, nearestPublic) {
  /** @type {Record<string, string>} */
  const hints = {}
  for (const entry of entries) {
    const name = entry.cssVar
    if (name in nearestPublic || name in hints) continue
    const duration = /^--duration-(\d+)$/.exec(name)
    const space = /^--a63-space-(\d+(?:_5)?)$/.exec(name)
    if (FIXED[name]) hints[name] = FIXED[name]
    else if (duration) hints[name] = nearestDuration(Number(duration[1]))
    else if (space) hints[name] = `--spacing(${space[1].replace('_', '.')})`
  }
  return Object.fromEntries(Object.entries(hints).sort(([a], [b]) => a.localeCompare(b)))
}
