'use client'

import { useEffect, useRef } from 'react'
import { useShikiHighlight } from './lib/use-shiki-highlight'

export interface MdxSourceViewProps {
  source: string
  /** 1-based, inclusive line range to highlight + scroll into view. */
  activeRange?: { startLine: number; endLine: number }
  className?: string
}

// The block padding and line height the recipe (mdx-editor) gives the source, so the
// active-range band lines up with shiki's rendered lines at any density.
const LINE_HEIGHT = 'var(--mdx-editor-line)'
const PRE_PADDING = 'var(--mdx-editor-pad)'

/**
 * Read-only, syntax-highlighted view of MDX source. Presentation-only — no
 * docking/positioning. MDX is highlighted as `tsx` (JSX superset). When
 * `activeRange` is set, those lines get a subtle highlight band and are
 * scrolled into view.
 *
 * Phase-2 seam: a future editable `MdxSourceEditor` replaces this surface inside
 * the same panel shell without changing the source plumbing.
 */
export function MdxSourceView({ source, activeRange, className }: MdxSourceViewProps) {
  const html = useShikiHighlight(source, 'tsx')
  const activeRef = useRef<HTMLDivElement>(null)

  // Scroll the active band into view when the range or content changes.
  // `html` is a trigger, not read in the body: the band only has correct
  // geometry once the highlighted source has rendered.
  // html re-triggers the scroll after highlight renders
  useEffect(() => {
    if (!activeRange) return
    activeRef.current?.scrollIntoView({ block: 'nearest' })
  }, [activeRange, html])

  const overlay = activeRange ? (
    <div
      aria-hidden
      className="mdx-editor-band pointer-events-none absolute inset-x-0"
      ref={activeRef}
      style={{
        // The shiki <pre> is padded by PRE_PADDING; offset the band to match.
        top: `calc(${PRE_PADDING} + ${activeRange.startLine - 1} * ${LINE_HEIGHT})`,
        height: `calc(${activeRange.endLine - activeRange.startLine + 1} * ${LINE_HEIGHT})`,
      }}
    />
  ) : null

  return (
    <div
      className={[
        'mdx-editor relative h-full overflow-auto [&_pre]:!m-0 [&_pre]:!bg-transparent',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      data-slot="mdx-editor"
    >
      {overlay}
      {html ? (
        <div className="relative" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre className="mdx-editor-fallback m-0">{source}</pre>
      )}
    </div>
  )
}
