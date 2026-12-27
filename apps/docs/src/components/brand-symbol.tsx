import { SYMBOL_SMALL } from '../lib/brand-logo.generated'

/** The ATOM63 symbol in the text colour, for sizes under 32px. The link around it carries the name. */
export function BrandSymbol({ className }: { className?: string }) {
  return (
    <svg aria-hidden className={className} fill="currentColor" viewBox={SYMBOL_SMALL.viewBox}>
      {SYMBOL_SMALL.paths.map(({ d }) => (
        <path d={d} fillRule="evenodd" key={d} />
      ))}
    </svg>
  )
}
