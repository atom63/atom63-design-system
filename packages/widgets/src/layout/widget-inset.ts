import type { CSSProperties } from 'react'
import type { WidgetSize } from '../types'
import { WIDGET_BODY_GAP_VALUES, WIDGET_BODY_INSET_VALUES } from './widget-ramps.generated'
import { wu } from './widget-unit-style'

/**
 * Shared body / face inset in design-px (256 authoring canvas).
 *
 * Calibrated so the OS63 188 cell resolves ≈ prior Tailwind `px-3` / `px-4`:
 * - 16 × 188/256 ≈ 11.75px (was `px-3`)
 * - 22 × 188/256 ≈ 16.1px (was `px-4`)
 *
 * Generated from the widget-type recipe in packages/design (it also prints the
 * `.a63-WidgetInset-*` classes). Prefer `widgetInsetStyle` over local `wuStyle.p(…)` or `px-3` / `p-3.5`.
 */
export const WIDGET_BODY_INSET = WIDGET_BODY_INSET_VALUES satisfies Record<WidgetSize, number>

/**
 * Shared stack gap in design-px between body children.
 * ≈ Tailwind `gap-2` / `gap-3` at the OS63 cell.
 */
export const WIDGET_BODY_GAP = WIDGET_BODY_GAP_VALUES satisfies Record<WidgetSize, number>

export type WidgetInsetMode =
  /** Full-face chrome-less body — padding on all sides. */
  | 'face'
  /**
   * Horizontal + bottom only. Used under `WidgetCardHeader`, and for
   * chrome-less faces with intentional top bleed (e.g. Behance ribbons).
   */
  | 'body'

export interface WidgetInsetStyleOptions {
  /** Include `gap` from `WIDGET_BODY_GAP`. Default true. */
  gap?: boolean
}

/** Design-px inset for a footprint. */
export function widgetInsetPx(size: WidgetSize): number {
  return WIDGET_BODY_INSET[size]
}

/**
 * Inline padding (+ optional gap) from the shared inset ramp.
 *
 * @example
 * // Chrome-less Behance / Instagram / Location / Weather
 * style={widgetInsetStyle(size, 'face')}
 *
 * // Under WidgetCardHeader (GitHub, Profile, …)
 * style={widgetInsetStyle(size, 'body')}
 *
 * @deprecated A `style` prop fails `atom63/no-inline-style`. Use
 * `widgetInsetClass(size, mode, options)`.
 */
export function widgetInsetStyle(
  size: WidgetSize,
  mode: WidgetInsetMode = 'face',
  options?: WidgetInsetStyleOptions
): CSSProperties {
  return insetStyle(size, mode, options)
}

/**
 * Class names for the shared inset ramp: padding (and, unless `gap: false`,
 * the stack gap) for a footprint. The classes live in
 * `@atom63/widgets/styles.css`, in the `components` layer, so a utility in the
 * same `className` (`pb-0`, `gap-2`) overrides that one property.
 *
 * @example
 * // Chrome-less face
 * <div className={cn('flex flex-col', widgetInsetClass(size, 'face'))}>…</div>
 *
 * // Under WidgetCardHeader
 * <WidgetBlock className={widgetInsetClass(size, 'body')}>…</WidgetBlock>
 */
export function widgetInsetClass(
  size: WidgetSize,
  mode: WidgetInsetMode = 'face',
  options?: WidgetInsetStyleOptions
): string {
  const classes = ['a63-WidgetInset', `a63-WidgetInset-${size}`]
  if (mode === 'face') classes.push('a63-WidgetInset-face')
  if (options?.gap !== false) classes.push('a63-WidgetInset-gap')
  return classes.join(' ')
}

/** `widgetInsetStyle` without the deprecation, for the package's own components. */
export function insetStyle(
  size: WidgetSize,
  mode: WidgetInsetMode = 'face',
  options?: WidgetInsetStyleOptions
): CSSProperties {
  const inset = WIDGET_BODY_INSET[size]
  const includeGap = options?.gap !== false
  const style: CSSProperties = {
    paddingInline: wu(inset),
    paddingBottom: wu(inset),
  }

  if (mode === 'face') {
    style.paddingTop = wu(inset)
  }

  if (includeGap) {
    style.gap = wu(WIDGET_BODY_GAP[size])
  }

  return style
}
