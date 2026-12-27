'use client'

import {
  createContext,
  useContext,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
} from 'react'
import type { WidgetSize } from '../types'
import { cn } from '../../lib/cn'

const WidgetSizeContext = createContext<WidgetSize>('small')

/**
 * Reports the size a widget is being rendered at, so a widget supporting more
 * than one size can pick the matching composition.
 */
export function useWidgetSize(): WidgetSize {
  return useContext(WidgetSizeContext)
}

export interface WidgetSizeProviderProps {
  children: ReactNode
  size: WidgetSize
}

export function WidgetSizeProvider({ children, size }: WidgetSizeProviderProps) {
  return <WidgetSizeContext.Provider value={size}>{children}</WidgetSizeContext.Provider>
}

type WidgetGridStyle = CSSProperties & {
  '--widget-cols'?: string
  '--widget-gap'?: string
}

export interface WidgetGridProps extends ComponentPropsWithRef<'div'> {
  /** Track count. Fixed, not responsive — every size keeps its shape at every width. @default 2 */
  columns?: number
  /** Gutter in CSS px. @default 12 */
  gap?: number
}

/**
 * Widget grid container. Owns track count and gap, and publishes both as custom
 * properties (`--widget-cols`, `--widget-gap`) so each tile's cell-derived unit
 * can divide them out. The defaults and the grid come from
 * `@atom63/ui-react/widgets.css`; `columns` and `gap` set the two properties inline.
 */
export function WidgetGrid({
  children,
  className,
  columns,
  gap,
  ref,
  style,
  ...props
}: WidgetGridProps) {
  const tracksStyle: WidgetGridStyle = {
    ...(columns === undefined ? null : { '--widget-cols': String(columns) }),
    ...(gap === undefined ? null : { '--widget-gap': `${gap}px` }),
    ...style,
  }

  return (
    <div className={cn('a63-WidgetGrid', className)} data-slot="widget-grid" ref={ref} {...props}>
      <div className="a63-WidgetGrid-tracks" data-slot="widget-grid-tracks" style={tracksStyle}>
        {children}
      </div>
    </div>
  )
}
