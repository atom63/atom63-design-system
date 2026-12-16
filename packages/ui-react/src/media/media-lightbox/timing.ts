import type { Transition } from 'motion/react'
import { MEDIA_LIGHTBOX_MOTION as M } from '../../lib/component-motion/media-lightbox.generated'
import { MEDIA_SPRING } from './motion'

/**
 * 开合形变的时序档位。
 *
 * 只给具名档位、不收任意 easing 字符串：未经验证的曲线在 iOS Safari 上会被
 * 整段跳过或抖动，而一个 lightbox 的开合是它最显眼的一次动画。
 */
export type LightboxTiming = 'default' | 'snappy' | 'relaxed' | 'spring'

export interface LightboxTimingSpec {
  /** 驱动 FLIP 形变与下拉回弹。 */
  mediaSpring: Transition & { stiffness: number; damping: number }
  /** 驱动 View Transitions 伪元素，经 CSS 变量下发。 */
  vtDurationMs: number
  vtEasing: string
}

const EMPHASIZED = 'var(--a63-motion-ease-emphasized)'
const ms = (seconds: number) => Math.round(seconds * 1000)

export const LIGHTBOX_TIMING: Record<LightboxTiming, LightboxTimingSpec> = {
  default: {
    mediaSpring: MEDIA_SPRING,
    vtDurationMs: ms(M.viewTransition.duration),
    vtEasing: EMPHASIZED,
  },
  snappy: {
    mediaSpring: M.snappySpring,
    vtDurationMs: ms(M.viewTransitionSnappy.duration),
    vtEasing: EMPHASIZED,
  },
  relaxed: {
    mediaSpring: M.relaxedSpring,
    vtDurationMs: ms(M.viewTransitionRelaxed.duration),
    vtEasing: EMPHASIZED,
  },
  spring: {
    mediaSpring: M.springySpring,
    vtDurationMs: ms(M.viewTransitionSpring.duration),
    vtEasing: EMPHASIZED,
  },
}

const DURATION_VAR = '--a63-lightbox-vt-duration'
const EASING_VAR = '--a63-lightbox-vt-easing'

/**
 * `::view-transition-*` 伪元素只解析 `:root` 上的自定义属性，所以时序不能写在
 * lightbox 自己的元素上——必须落到 documentElement，用完再收走。
 */
export function applyTimingVars(element: HTMLElement, timing: LightboxTiming): void {
  const spec = LIGHTBOX_TIMING[timing]
  element.style.setProperty(DURATION_VAR, `${spec.vtDurationMs}ms`)
  element.style.setProperty(EASING_VAR, spec.vtEasing)
}

export function clearTimingVars(element: HTMLElement): void {
  element.style.removeProperty(DURATION_VAR)
  element.style.removeProperty(EASING_VAR)
}
