import {
  Accordion,
  AccordionActions,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
} from '@atom63/ui-react'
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
  anatomy: (
    <Accordion className="w-full" defaultValue={['plan']}>
      <AccordionItem value="plan">
        <AccordionTrigger>Team plan</AccordionTrigger>
        <AccordionActions>
          <Button size="sm" variant="outline">
            Change
          </Button>
        </AccordionActions>
        <AccordionContent>Settled on the next bill.</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
  base: <Section />,
  states: {
    disabled: <Section disabled />,
    open: <Section open />,
  },
}
