import type { CSSProperties } from 'react'

export const GRID_CHROME_VARS = {
  lineColor: '--a63-grid-line-color',
  guideColor: '--a63-grid-guide-color',
  crosshairColor: '--a63-grid-crosshair-color',
  hairlineWidth: '--a63-grid-hairline-width',
  lineStyle: '--a63-grid-line-style',
} as const

export type GridChromeLineStyle = 'solid' | 'dashed'
export type GridChromeTone = 'subtle' | 'neutral' | 'strong'

export type GridChromeCssVars = Partial<
  Record<(typeof GRID_CHROME_VARS)[keyof typeof GRID_CHROME_VARS], string>
>

export type GridChromeStyle = CSSProperties & GridChromeCssVars
