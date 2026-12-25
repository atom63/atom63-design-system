import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Section({ disabled, open }: { disabled?: boolean; open?: boolean }) {
  return (
    <Accordion className="w-full" defaultValue={open ? ['plan'] : []} disabled={disabled}>
      <AccordionItem value="plan">
        <AccordionTrigger>Change plan</AccordionTrigger>
        <AccordionContent>Settled on the next bill.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

export const figures: ComponentFigures = {
  base: <Section />,
  states: {
    disabled: <Section disabled />,
    open: <Section open />,
  },
}
