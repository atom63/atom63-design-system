'use client'

import { type ComponentPropsWithoutRef, createContext, type ReactNode, useContext } from 'react'
import { cn } from '../../lib/cn'
import { containerFrameClassName, type ContainerMaxWidth } from '../max-width'
import type { GridChromeLineStyle, GridChromeStyle, GridChromeTone } from './style'

export interface GridChromeContextValue {
  crosshairs: boolean
  /** True when page rails are painted by {@link GridChrome}. */
  fixedRails: boolean
  lineStyle: GridChromeLineStyle
  maxWidth: ContainerMaxWidth
}

const GridChromeContext = createContext<GridChromeContextValue | null>(null)

export function useGridChrome(): GridChromeContextValue | null {
  return useContext(GridChromeContext)
}

export interface GridChromeProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  children: ReactNode
  /**
   * Default sparkle crosshairs on nested `GridRule`s.
   * @default true
   */
  crosshairs?: boolean
  /**
   * Full-height vertical rails matching `maxWidth`. Absolute inside the chrome
   * (not `position: fixed` / sticky-on-self) so `max-w-*` + `mx-auto` keep working
   * and edges stay symmetric with the scroll container.
   * @default true
   */
  fixedRails?: boolean
  /**
   * Stroke style shared by rails, rules, and guides.
   * @default 'dashed'
   */
  lineStyle?: GridChromeLineStyle
  maxWidth?: ContainerMaxWidth
  /**
   * Central color preset for rails, rules, guides, and crosshairs, drawn by the
   * grid-chrome recipe. Override individual values with the `GRID_CHROME_VARS`
   * CSS variables on `style`.
   * @default 'neutral'
   */
  tone?: GridChromeTone
  style?: GridChromeStyle
}

/**
 * Firecrawl-style page frame: continuous column rails + crosshair context.
 *
 * Wrap the **entire scroll document** (header, main, footer) so one pair of
 * rails meets every band. Nesting `GridChrome` only around a page body leaves
 * the footer as a floating card — the opposite of Firecrawl’s T-junctions.
 */
export function GridChrome({
  children,
  className,
  crosshairs = true,
  fixedRails = true,
  lineStyle = 'dashed',
  maxWidth = 'default',
  style,
  tone = 'neutral',
  ...props
}: GridChromeProps) {
  return (
    <GridChromeContext.Provider value={{ crosshairs, fixedRails, lineStyle, maxWidth }}>
      <div
        className={cn('a63-GridChrome', className)}
        data-line-style={lineStyle}
        data-slot="grid-chrome"
        data-tone={tone === 'default' ? 'neutral' : tone}
        style={style}
        {...props}
      >
        {fixedRails ? (
          <div aria-hidden className="a63-GridChrome-rails-root" data-slot="grid-chrome-rails-root">
            {/*
              The rails sit above a sticky header so its backdrop blur never frosts the hairlines.
              Width is constrained here (not sticky-on-self) so the max-width frame stays aligned
              with the scrollport.
            */}
            <div
              className={cn('a63-GridChrome-rails', containerFrameClassName(maxWidth))}
              data-slot="grid-chrome-rails"
            />
          </div>
        ) : null}
        <div className="a63-GridChrome-content">{children}</div>
      </div>
    </GridChromeContext.Provider>
  )
}
