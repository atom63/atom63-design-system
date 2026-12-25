import { Button } from '@atom63/ui-react'
import { AppView, type AppViewProps } from '@atom63/ui-react/layout'
import { ArrowDown, Inbox, Pause, Send, Star } from 'lucide-react'
import type { ReactNode } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Lines({ children }: { children: readonly string[] }) {
  return (
    <div className="grid grid-cols-1 gap-item p-item text-xs">
      {children.map(line => (
        <span className="truncate" key={line}>
          {line}
        </span>
      ))}
    </div>
  )
}

const TRACKS = <Lines>{['Morning rotation', 'Quiet hours', 'Late drive']}</Lines>

/** The resize edge is AppView's own element, so the state is put on it from outside. */
function OnPart({ children, selector }: { children: ReactNode; selector: string }) {
  return (
    <div
      className="w-full"
      ref={node => node?.querySelector(selector)?.setAttribute('data-figure-target', '')}
    >
      {children}
    </div>
  )
}

function Library(props: Partial<AppViewProps>) {
  return (
    <AppView
      className="h-40 w-full rounded-lg border border-border"
      chrome="flush"
      panel={<Lines>{['Playlists', 'Albums', 'Artists']}</Lines>}
      panelWidth="6rem"
      resizable
      topBar={<strong className="text-xs font-semibold">Library</strong>}
      {...props}
    >
      {TRACKS}
    </AppView>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <AppView
      aside={<Lines>{['Up next', 'Late drive', 'Slow tide']}</Lines>}
      asideWidth="6rem"
      bottomBar={
        <>
          <span className="flex-1 text-xs">Quiet hours</span>
          <Button aria-label="Pause" size="icon-xs" variant="ghost">
            <Pause aria-hidden />
          </Button>
        </>
      }
      className="h-80 w-full rounded-lg border border-border"
      chrome="flush"
      overlay={
        <Button aria-label="To the end" size="icon-xs" variant="outline">
          <ArrowDown aria-hidden />
        </Button>
      }
      panel={<Lines>{['Playlists', 'Albums', 'Artists']}</Lines>}
      panelWidth="6rem"
      rail={
        <div className="grid justify-items-center gap-group pt-item text-muted-foreground [&_svg]:size-4">
          <Inbox aria-hidden />
          <Star aria-hidden />
          <Send aria-hidden />
        </div>
      }
      railWidth="2.5rem"
      topBar={<strong className="text-xs font-semibold">Library</strong>}
      topBarSpan="main"
    >
      {TRACKS}
    </AppView>
  ),
  base: <Library />,
  stateLayout: 'pair',
  states: {
    hover: (
      <OnPart selector=".a63-AppView-resize-handle">
        <Library />
      </OnPart>
    ),
    'focus-visible': (
      <OnPart selector='[data-slot="app-view-main"]'>
        {/* The binding names no part for this state, so the check looks for it on the root. */}
        <Library data-figure-force="focus-visible" />
      </OnPart>
    ),
  },
}
