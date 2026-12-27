import { AgentRegion, Input, Label } from '@atom63/ui-react'
import { useId, useState } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Region({ working = false }: { working?: boolean }) {
  const id = useId()
  const [field, setField] = useState<HTMLInputElement | null>(null)
  return (
    <AgentRegion className="flex w-full max-w-80 flex-col gap-item" target={working ? field : null}>
      <Label htmlFor={id}>Project name</Label>
      <Input defaultValue="Atlas" id={id} ref={setField} />
    </AgentRegion>
  )
}

export const figures: ComponentFigures = {
  anatomy: <Region working />,
  base: <Region />,
  stateLayout: 'pair',
  states: { working: <Region working /> },
}
