'use client'

import { AnimatePresence, useReducedMotion } from 'motion/react'
import { type ReactNode, useEffect, useLayoutEffect, useRef } from 'react'
import { cn } from '../../lib/cn'
import {
  getWidgetHostCrossfadeMotion,
  shouldReduceWidgetHostMotion,
  widgetHostSizeMotionTransition,
} from './widget-host-transition-config'
import { WidgetHostMotionLayer } from './widget-host-motion-layer'

/**
 * Crossfade inner widget content while the outer card shell stays mounted.
 *
 * Each layer grows from its top-start corner. `originClassName` adds a class
 * to the layer to change that (a consumer utility such as `origin-center`
 * outranks the stylesheet's default).
 */
export function WidgetHostContentTransition({
  children,
  className,
  contentClassName,
  contentKey,
  originClassName,
}: {
  children: ReactNode
  className?: string
  contentClassName?: string
  contentKey: string
  originClassName?: string
}) {
  const reduceMotion = useReducedMotion()
  const slotRef = useRef<HTMLDivElement>(null)
  const frozenExitWidthRef = useRef<number | null>(null)

  // The outgoing layer keeps the slot's width while it fades, so its content
  // does not reflow into the incoming size. The observer keeps that width
  // current without reading layout: reading `offsetWidth` in a layout effect
  // forced a layout of the whole page each time a widget mounted.
  useEffect(() => {
    const slot = slotRef.current
    if (!slot || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      const borderBox = entry?.borderBoxSize?.[0]
      frozenExitWidthRef.current = borderBox ? Math.round(borderBox.inlineSize) : slot.offsetWidth
    })
    observer.observe(slot)
    return () => observer.disconnect()
  }, [])

  // Without an observer, measure after each swap as before. contentKey is the
  // re-measure trigger even though the effect body does not read it.
  useLayoutEffect(() => {
    if (typeof ResizeObserver !== 'undefined') return
    frozenExitWidthRef.current = slotRef.current?.offsetWidth ?? null
  }, [contentKey])

  const prefersReducedMotion = shouldReduceWidgetHostMotion(reduceMotion)
  const frozenExitWidth = frozenExitWidthRef.current

  return (
    <div
      className={cn('a63-WidgetHostContentTransition', className)}
      data-slot="widget-host-content-transition"
      ref={slotRef}
    >
      <AnimatePresence initial={false} mode="sync">
        <WidgetHostMotionLayer
          animate={{
            ...getWidgetHostCrossfadeMotion('active', reduceMotion),
            width: '100%',
          }}
          className={cn('a63-WidgetHostContentTransition-layer', originClassName, contentClassName)}
          exit={{
            ...getWidgetHostCrossfadeMotion('exit', reduceMotion),
            width: frozenExitWidth ?? '100%',
          }}
          initial={{
            ...getWidgetHostCrossfadeMotion('enter', reduceMotion),
            width: '100%',
          }}
          hint={prefersReducedMotion ? undefined : 'opacity, filter'}
          key={contentKey}
          transition={prefersReducedMotion ? { duration: 0 } : widgetHostSizeMotionTransition}
        >
          {children}
        </WidgetHostMotionLayer>
      </AnimatePresence>
    </div>
  )
}
