import {
  cloneElement,
  type CSSProperties,
  type HTMLAttributes,
  isValidElement,
  type ReactElement,
} from 'react'
import { type WidgetTypeRampRoleInput, widgetTypeRole } from '../layout'
import { widgetTypeClass } from '../layout/widget-type'
import type { WidgetSize } from '../types'
import { cn } from '../utils'
import { useWidgetSurfaceSize } from './widget-surface'

export type WidgetTextTone = 'neutral' | 'muted'

/** A tone WidgetText accepts: `default` is the deprecated name of `neutral`. */
export type WidgetTextToneInput = WidgetTextTone | 'default'

export interface WidgetTextProps extends Omit<HTMLAttributes<HTMLElement>, 'style'> {
  /** A step of the widget type ramp: `display` for the hero value, `label` for supporting text. */
  variant: WidgetTypeRampRoleInput
  /**
   * The footprint the text is sized for. Defaults to the enclosing
   * `WidgetCard` or `WidgetSurface`, then `medium`.
   */
  size?: WidgetSize
  /**
   * `neutral` takes the widget's foreground; `muted` rests in the secondary text color, for labels
   * under a value. `default` is the deprecated name of `neutral`. @default 'neutral'
   */
  tone?: WidgetTextToneInput
  /**
   * The element to render, such as a router link: `render={<Link to="/" />}`.
   * It receives the text's class, data attributes and type size. @default <span />
   */
  render?: ReactElement<{ className?: string; style?: CSSProperties }>
}

/**
 * Text on the widget type ramp. It sizes itself in widget units, so it scales
 * with the tile, and takes its color from the widget's foreground or, muted,
 * from the secondary text color. Use it instead of spreading
 * `widgetTypeStyle()` into a `style` prop. Where the element is not text you
 * can wrap, put `widgetTypeClass()` in its `className`.
 */
export function WidgetText({
  children,
  className,
  render,
  size,
  tone: toneInput = 'neutral',
  variant,
  ...props
}: WidgetTextProps) {
  const tone: WidgetTextTone = toneInput === 'default' ? 'neutral' : toneInput
  const surfaceSize = useWidgetSurfaceSize()
  const resolvedSize = size ?? surfaceSize ?? 'medium'
  const shared = {
    ...props,
    'data-slot': 'widget-text',
    'data-tone': tone,
    'data-variant': widgetTypeRole(variant),
  }
  const typeClass = widgetTypeClass(variant, resolvedSize)

  if (render && isValidElement(render)) {
    return cloneElement(render, {
      ...shared,
      className: cn('a63-WidgetText', typeClass, render.props.className, className),
      ...(children !== undefined ? { children } : {}),
    })
  }

  return (
    <span {...shared} className={cn('a63-WidgetText', typeClass, className)}>
      {children}
    </span>
  )
}
