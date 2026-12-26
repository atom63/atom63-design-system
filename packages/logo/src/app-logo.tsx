import type { CSSProperties } from 'react'

import {
  LOCKUP,
  SYMBOL_SMALL_BELOW,
  SYMBOL_SMALL_SVG,
  SYMBOL_SVG,
  WORDMARK_SVG,
  type SvgData,
} from './primitives'

function aspect({ viewBox }: SvgData) {
  const [, , width = 1, height = 1] = viewBox.split(' ').map(Number)
  return width / height
}

interface PartProps {
  className?: string
  /** Inside a combined logo the wrapper carries the name, so the part is hidden. */
  decorative?: boolean
  style?: CSSProperties
}

/** The drawings touch their view box, which a browser clips to whole pixels at a fractional size. */
const UNCLIPPED = { overflow: 'visible' } as const

const partA11y = (decorative?: boolean) =>
  decorative ? ({ 'aria-hidden': true } as const) : ({ role: 'img' } as const)

function Drawing({
  className,
  data,
  decorative,
  height,
  style,
}: PartProps & { data: SvgData; height: number }) {
  return (
    <svg
      className={className}
      {...partA11y(decorative)}
      style={{ ...UNCLIPPED, ...style }}
      fill="none"
      height={height}
      viewBox={data.viewBox}
      width={height * aspect(data)}
      xmlns="http://www.w3.org/2000/svg"
    >
      {decorative ? null : <title>ATOM63</title>}
      <path d={data.path} fill="currentColor" fillRule={data.fillRule} />
    </svg>
  )
}

function SymbolSvg(props: PartProps & { height: number }) {
  const data = props.height < SYMBOL_SMALL_BELOW ? SYMBOL_SMALL_SVG : SYMBOL_SVG
  return <Drawing {...props} data={data} />
}

function WordmarkSvg(props: PartProps & { height: number }) {
  return <Drawing {...props} data={WORDMARK_SVG} />
}

export interface AppLogoProps {
  className?: string
  colored?: boolean
  /** The symbol's height in px; the wordmark and gap scale from it. Under 32 it draws the small symbol. */
  height?: number
  variant?: 'horizontal' | 'symbol' | 'vertical' | 'wordmark'
}

export function AppLogo({
  variant = 'horizontal',
  height = 32,
  colored = false,
  className,
}: AppLogoProps) {
  // The brand's primary action color, so the symbol follows the active brand and mode.
  const symbolStyle = colored ? { color: 'var(--a63-action-primary)' } : undefined

  switch (variant) {
    case 'horizontal':
      return (
        <div
          aria-label="ATOM63"
          className={className}
          role="img"
          style={{
            alignItems: 'center',
            display: 'inline-flex',
            gap: height * LOCKUP.horizontal.gap,
          }}
        >
          <SymbolSvg decorative height={height} style={symbolStyle} />
          <WordmarkSvg decorative height={height * LOCKUP.horizontal.wordmarkHeight} />
        </div>
      )

    case 'vertical':
      return (
        <div
          aria-label="ATOM63"
          className={className}
          role="img"
          style={{
            alignItems: 'center',
            display: 'inline-flex',
            flexDirection: 'column',
            gap: height * LOCKUP.vertical.gap,
          }}
        >
          <SymbolSvg decorative height={height} style={symbolStyle} />
          <WordmarkSvg decorative height={height * LOCKUP.vertical.wordmarkHeight} />
        </div>
      )

    case 'symbol':
      return <SymbolSvg className={className} height={height} style={symbolStyle} />

    case 'wordmark':
      return <WordmarkSvg className={className} height={height} />

    default:
      return null
  }
}
