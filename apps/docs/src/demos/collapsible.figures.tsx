import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleIndicator,
  CollapsibleTrigger,
} from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Total({ disabled, open }: { disabled?: boolean; open?: boolean }) {
  return (
    <Collapsible className="w-full" defaultOpen={open} disabled={disabled}>
      <CollapsibleTrigger render={<Button className="w-full justify-between" variant="ghost" />}>
        Total €119.50
        <CollapsibleIndicator />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <p className="m-0 px-3 py-item text-sm text-muted-foreground">With €9.00 delivery.</p>
      </CollapsibleContent>
    </Collapsible>
  )
}

export const figures: ComponentFigures = {
  base: <Total />,
  states: {
    disabled: <Total disabled />,
    ending: null,
    open: <Total open />,
    starting: null,
  },
}
