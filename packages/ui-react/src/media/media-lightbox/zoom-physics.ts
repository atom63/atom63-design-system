import { rubberBand, stretchFor } from './track-physics'

/**
 * The arithmetic of panning and pinching a zoomed photo, kept apart from the
 * DOM so every rule can be tested on plain numbers.
 */

/** Where the media is drawn: scaled about its own centre, then moved by `x` and `y` pixels. */
export interface Transform {
  scale: number
  x: number
  y: number
}

export interface Range {
  min: number
  max: number
}

/**
 * How far past its smallest or largest scale a pinch can stretch the photo, as
 * a share of that scale. It is approached, never reached.
 */
const SCALE_STRETCH = 0.5

/**
 * How long a released pan takes to lose most of its speed, in milliseconds.
 * The photo leaves at the speed the finger let go at and slows exponentially.
 */
export const COAST_TIME_CONSTANT = 325
/** A release slower than this (px/ms) was a placement, not a flick. */
export const COAST_MIN_VELOCITY = 0.05

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

/**
 * The offsets one axis may rest at.
 *
 * Media larger than the view travels until its own edge meets the view's edge,
 * never further, so a pan cannot uncover the stage beside it. Media that fits
 * has nowhere to go: it stays in its own place, or as near to it as keeps it
 * whole when that place is off the view's centre.
 *
 * @param media the scaled media's size on this axis
 * @param view the view's size on this axis
 * @param offCentre how far the media's own centre sits from the view's
 */
export function panRange(media: number, view: number, offCentre: number): Range {
  const reach = (media - view) / 2
  if (reach > 0) {
    return { max: reach - offCentre, min: -reach - offCentre }
  }
  const rest = clamp(0, reach - offCentre, -reach - offCentre)
  return { max: rest, min: rest }
}

/** Follows the finger inside the range and stretches past either end of it. */
export function elastic(value: number, { max, min }: Range, view: number): number {
  if (value < min) {
    return min - rubberBand(min - value, view)
  }
  if (value > max) {
    return max + rubberBand(value - max, view)
  }
  return value
}

/** The finger position that `elastic` draws at `drawn`, for picking up a stretched photo. */
export function unelastic(drawn: number, { max, min }: Range, view: number): number {
  if (drawn < min) {
    return min - stretchFor(min - drawn, view)
  }
  if (drawn > max) {
    return max + stretchFor(drawn - max, view)
  }
  return drawn
}

/** The same stretch for a pinch, measured against the limit it passed. */
export function elasticScale(scale: number, { max, min }: Range): number {
  if (scale < min) {
    return min - min * rubberBand(1 - scale / min, SCALE_STRETCH)
  }
  if (scale > max) {
    return max + max * rubberBand(scale / max - 1, SCALE_STRETCH)
  }
  return scale
}

export function unelasticScale(drawn: number, { max, min }: Range): number {
  if (drawn < min) {
    return min - min * stretchFor(1 - drawn / min, SCALE_STRETCH)
  }
  if (drawn > max) {
    return max + max * stretchFor(drawn / max - 1, SCALE_STRETCH)
  }
  return drawn
}

/**
 * Rescales so that whatever was under `from` ends up under `to`. Both are
 * measured from the media's untransformed centre.
 */
export function scaleAbout(
  current: Transform,
  scale: number,
  from: { x: number; y: number },
  to: { x: number; y: number } = from
): Transform {
  const ratio = scale / current.scale
  return {
    scale,
    x: to.x - (from.x - current.x) * ratio,
    y: to.y - (from.y - current.y) * ratio,
  }
}
