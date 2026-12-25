import { HoverCard, HoverCardContent, HoverCardTrigger } from '@atom63/ui-react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'

function Mention({ open }: { open?: boolean }) {
  return (
    <HoverCard open={open}>
      <HoverCardTrigger
        className="text-sm font-medium text-foreground underline underline-offset-4"
        href="#ines"
      >
        Inês Duarte
      </HoverCardTrigger>
      <HoverCardContent>
        <p className="m-0 text-sm font-medium text-foreground">Inês Duarte</p>
        <p className="m-0 text-xs text-muted-foreground">Print editor, Lisbon</p>
      </HoverCardContent>
    </HoverCard>
  )
}

const OPEN = (
  <OpenStage height={160}>
    <div className="h-28">
      <Mention open />
    </div>
  </OpenStage>
)

export const figures: ComponentFigures = {
  base: OPEN,
  open: { height: 288, props: { defaultOpen: true } },
  parts: { portal: null, root: null },
  stateLayout: 'pair',
  states: {
    closed: <Mention />,
    ending: null,
    open: OPEN,
    starting: null,
  },
}
