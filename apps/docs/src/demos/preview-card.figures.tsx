import { PreviewCard, PreviewCardPopup, PreviewCardTrigger } from '@atom63/ui-react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'

function Reference({ open }: { open?: boolean }) {
  return (
    <PreviewCard open={open}>
      <PreviewCardTrigger
        className="text-sm font-medium text-foreground underline underline-offset-4"
        href="#dunes"
      >
        Three days in the dunes
      </PreviewCardTrigger>
      <PreviewCardPopup>
        <div>
          <p className="m-0 font-medium text-foreground">Three days in the dunes</p>
          <p className="m-0 text-muted-foreground">Field notes, 8 min read</p>
        </div>
      </PreviewCardPopup>
    </PreviewCard>
  )
}

const OPEN = (
  <OpenStage height={160}>
    <div className="h-28">
      <Reference open />
    </div>
  </OpenStage>
)

export const figures: ComponentFigures = {
  base: OPEN,
  open: { height: 384, props: { defaultOpen: true } },
  parts: { portal: null, root: null },
  stateLayout: 'pair',
  states: {
    closed: <Reference />,
    ending: null,
    open: OPEN,
    starting: null,
  },
}
