import { PortalContainerProvider } from '@atom63/ui-react'
import type { Theme } from '@atom63/ui-foundation'
import { createContext, type CSSProperties, type ReactNode, useState } from 'react'

/** The theme and mode of the pane a specimen is drawn in, for a frame that sets them itself. */
export const PaneContext = createContext<{ mode: 'light' | 'dark'; theme: Theme }>({
  mode: 'light',
  theme: 'modern',
})

/** One labelled row of a theme pane: a component, or a few that belong together. */
export type ThemeSpecimen = {
  /**
   * The component specs the row draws (folder names in `packages/design/components`). The unit
   * test reads them to find a component with no row; the browser check then finds each one on the
   * page, so a wrong entry fails too.
   */
  covers: readonly string[]
  /**
   * Why the row's content runs past its box on purpose: it scrolls, or shows an ellipsis. The
   * browser check fails any other row that cuts its text in one of the themes.
   */
  cuts?: string
  label: string
  Specimen: () => ReactNode
}

export type ThemeSpecimenGroup = {
  id: string
  specimens: readonly ThemeSpecimen[]
  title: string
}

export function Wrap({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-item">{children}</div>
}

export function Stack({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-group">{children}</div>
}

/*
 * A box that holds one open overlay. The transform makes it the containing block of the popup's
 * fixed backdrop and viewport, so the overlay lays out inside the pane, in the pane's theme. The
 * clip margin leaves room for the popup's shadow (a length: Chrome drops a calc() there).
 */
export function OverlayStage({ children, height }: { children: ReactNode; height: number }) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  return (
    <div
      className="relative [transform:translateZ(0)] overflow-clip [overflow-clip-margin:1rem]"
      ref={setContainer}
      style={{ '--a63-viewport-height': `${height}px`, blockSize: height } as CSSProperties}
    >
      {container ? (
        <PortalContainerProvider container={container}>{children}</PortalContainerProvider>
      ) : null}
    </div>
  )
}

const LANDSCAPE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa8d6"/><stop offset="1" stop-color="#f3d9b8"/></linearGradient></defs><rect width="960" height="540" fill="url(#s)"/><circle cx="690" cy="190" r="54" fill="#fff4d6"/><path d="M0 360 220 210 400 350 560 240 960 420V540H0Z" fill="#6d7f9c"/><path d="M0 440 260 330 520 450 760 360 960 460V540H0Z" fill="#35506b"/></svg>`

/** A drawn landscape, inlined so the page and its screenshots need no network. */
export const PICTURE = `data:image/svg+xml;utf8,${encodeURIComponent(LANDSCAPE)}`

/** The same landscape without colour, for a before and after. */
export const PICTURE_MUTED = `data:image/svg+xml;utf8,${encodeURIComponent(
  LANDSCAPE.replaceAll('#7fa8d6', '#a9a9a9')
    .replaceAll('#f3d9b8', '#d9d9d9')
    .replaceAll('#fff4d6', '#f2f2f2')
    .replaceAll('#6d7f9c', '#808080')
    .replaceAll('#35506b', '#505050')
)}`

/** The front hill alone on a clear ground, for a layer that stands before the content. */
export const PICTURE_FRONT = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540"><path d="M0 500 260 450 520 505 760 460 960 510V540H0Z" fill="#35506b"/></svg>'
)}`
