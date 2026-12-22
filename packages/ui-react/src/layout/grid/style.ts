import type { CSSProperties } from 'react'

export const GRID_CHROME_VARS = {
  lineColor: '--a63-grid-line-color',
  guideColor: '--a63-grid-guide-color',
  crosshairColor: '--a63-grid-crosshair-color',
  hairlineWidth: '--a63-grid-hairline-width',
  lineStyle: '--a63-grid-line-style',
} as const

export type GridChromeLineStyle = 'solid' | 'dashed'
/** `default` is the old name of `neutral`, kept as an alias. */
export type GridChromeTone = 'subtle' | 'neutral' | 'strong' | 'default'

export type GridChromeCssVars = Partial<
  Record<(typeof GRID_CHROME_VARS)[keyof typeof GRID_CHROME_VARS], string>
>

export type GridChromeStyle = CSSProperties & GridChromeCssVars

/**
 * The GridChrome style for a tone and a line style.
 *
 * @deprecated The grid-chrome recipe draws the tone and the line style from GridChrome's
 * `tone` and `lineStyle` props; this returns the `style` it is given, so existing callers keep
 * their overrides. Set the `GRID_CHROME_VARS` variables on `style` to override a colour.
 */
export function gridChromeStyle({
  style,
}: {
  lineStyle: GridChromeLineStyle
  style?: GridChromeStyle
  tone: GridChromeTone
}): GridChromeStyle {
  return { ...style }
}
