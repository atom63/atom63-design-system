import { type CSSProperties, lazy, type ReactNode, Suspense, useEffect, useState } from 'react'
import { cn, PortalContainerProvider } from '@atom63/ui-react'
import { loadChunk } from '../../lib/load-chunk'
import { type DemoComponent, demoLoaders } from './figure-data'
import type { ComponentFigures, FigureScrim } from './figure-types'

const demos = new Map<string, DemoComponent>()

/** The component's demo, loaded when it is first drawn. */
export function demoComponent(slug: string): DemoComponent | null {
  const loaders = demoLoaders(slug)
  if (!loaders) return null
  const known = demos.get(slug)
  if (known) return known
  const Demo = lazy(() => loadChunk(loaders.load))
  demos.set(slug, Demo)
  return Demo
}

/**
 * A box an overlay opens inside. The transform makes it the containing block of the overlay's
 * fixed layers, and the overlay mounts in it. An overlay focuses itself as it opens; the box takes
 * no focus for its first moment, so an open demo leaves the reader where they are.
 */
export function OpenStage({
  children,
  height,
  scrim,
}: {
  children: ReactNode
  height: number
  scrim?: FigureScrim
}) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const [settled, setSettled] = useState(false)
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(true), 600)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div
      className="docs-open-stage"
      inert={!settled}
      // Kept while a demo in it loads: React detaches the ref of a suspended tree, which would unmount
      // the demo and start over.
      ref={node => {
        if (node) setContainer(node)
      }}
      style={{ '--a63-viewport-height': `${height}px`, blockSize: height } as CSSProperties}
    >
      {scrim ? (
        <div
          aria-hidden
          className={cn('docs-open-scrim', `a63-${scrim}-backdrop`)}
          data-slot={`${scrim.toLowerCase()}-backdrop`}
        />
      ) : null}
      {container ? (
        <PortalContainerProvider container={container}>
          <Suspense>{children}</Suspense>
        </PortalContainerProvider>
      ) : null}
    </div>
  )
}

/**
 * The demo as the page shows it: an overlay open in its stage, anything else as it is. The preview's
 * overlay closes like any other; a `still` one stays open, since a press on the page or Escape would
 * leave a figure of nothing that no one can open again.
 */
export function ShownDemo({
  Demo,
  open,
  still = false,
}: {
  Demo: DemoComponent
  open: ComponentFigures['open']
  still?: boolean
}) {
  if (!open) return <Demo />
  const { defaultOpen, ...props } = open.props
  return (
    <OpenStage height={open.height} scrim={open.scrim}>
      <Demo {...(still && defaultOpen ? { ...props, open: true } : open.props)} />
    </OpenStage>
  )
}
