import { Button, Tooltip, TooltipContent, TooltipTrigger } from '@atom63/ui-react'
import { Link } from 'lucide-react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'

function AddLink({ open }: { open?: boolean }) {
  return (
    <Tooltip open={open}>
      <TooltipTrigger
        render={
          <Button aria-label="Add a link" size="icon" variant="outline">
            <Link aria-hidden />
          </Button>
        }
      />
      <TooltipContent>Add a link</TooltipContent>
    </Tooltip>
  )
}

const OPEN = (
  <OpenStage height={96}>
    <div className="pt-8">
      <AddLink open />
    </div>
  </OpenStage>
)

export const figures: ComponentFigures = {
  anatomy: OPEN,
  anatomyZoom: 2,
  base: OPEN,
  open: { height: 160, props: { defaultOpen: true } },
  parts: { root: null, trigger: '.docs-open-stage button' },
  states: {
    closed: <AddLink />,
    ending: null,
    instant: null,
    open: OPEN,
    starting: null,
  },
}
