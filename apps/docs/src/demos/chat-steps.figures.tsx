import { ChatStep, ChatSteps } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Steps({ open }: { open?: boolean }) {
  return (
    <ChatSteps className="w-full" defaultOpen={open} label="Used 2 tools">
      <ChatStep description="14 trains from $38">Searched trains</ChatStep>
      <ChatStep description="Near the river, under $180">Compared hotels</ChatStep>
    </ChatSteps>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <div className="w-full max-w-64">
      <Steps open />
    </div>
  ),
  base: <Steps />,
  stateLayout: 'pair',
  states: {
    open: <Steps open />,
    running: (
      <ChatSteps className="w-full" label="Working" running>
        <ChatStep status="running">Searching trains</ChatStep>
      </ChatSteps>
    ),
  },
}
