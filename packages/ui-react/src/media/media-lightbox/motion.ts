import type { Transition } from 'motion/react'

import { MEDIA_LIGHTBOX_MOTION as M } from '../../lib/component-motion/media-lightbox.generated'

/**
 * Every timing the lightbox animates on, in one place. The values are design data in
 * packages/design/motion/component-motion.json (`media-lightbox`); this module names them.
 *
 * The tile, the overlay, and the gesture hooks all read from here so the
 * opening morph, the closing morph, and the caller's own hover-freeze cannot
 * drift apart into three slightly different ideas of how long a close takes.
 */

/**
 * The open/close morph and the pull-to-dismiss settle.
 *
 * A spring rather than a fixed duration: a spring re-targets from wherever it
 * currently is, so closing a lightbox that is still opening reads as one object
 * changing its mind rather than two animations fighting. Damped just under
 * critical — enough life to feel physical, not enough to visibly overshoot a
 * photograph's edges.
 */
export const MEDIA_SPRING = M.mediaSpring satisfies Transition

/** Returning the media to centre after a pull that did not travel far enough. */
export const PULL_SETTLE_SPRING = M.pullSettleSpring satisfies Transition

/**
 * The paging track settling onto a slide, in slide units (1 = one slide plus
 * the gap). Just under critical damping: a released flick hands the spring its
 * speed and glides in without bouncing off the neighbour's edge. `restSpeed`
 * is explicit because the default is tuned for pixels, and a slide unit is a
 * whole screen.
 */
export const PAGE_SPRING = M.pageSpring satisfies Transition

/** Discrete zoom steps: buttons, `+`/`-`, double-tap. Critically damped — a photo that bounces at the end of a zoom looks broken. */
export const ZOOM_STEP_SPRING = M.zoomStepSpring satisfies Transition

/** No thumbnail to grow from, or it has scrolled away: cross-fade instead. */
export const MEDIA_FADE = M.mediaFade satisfies Transition

/**
 * Opacity stays on tweens.
 *
 * A spring's overshoot is invisible on a transform and obvious on an opacity —
 * it clips at 1 and the fade appears to stall. These also stage the exit:
 * chrome leaves first, the photo flies home, the backdrop lifts last, so the
 * close reads as a sequence instead of everything blinking out at once.
 */
export const BACKDROP_IN = M.backdropIn satisfies Transition

export const BACKDROP_OUT = M.backdropOut satisfies Transition

export const CHROME_IN = M.chromeIn satisfies Transition

export const CHROME_OUT = M.chromeOut satisfies Transition

/** The zoom cursor's plus sign arriving and leaving. */
export const ZOOM_CURSOR_FADE = M.zoomCursor satisfies Transition

/** How far the dock and the floating controls drop as they leave. */
export const CHROME_EXIT_OFFSET = 8
