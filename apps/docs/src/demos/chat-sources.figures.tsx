import { ChatSource, ChatSources } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Sources({ open }: { open?: boolean }) {
  return (
    <ChatSources className="w-full" defaultOpen={open} label="Used 2 sources">
      <ChatSource
        href="https://www.nps.gov/yose/planyourvisit/hdpermits.htm"
        title="Half Dome permits"
      />
      <ChatSource description="PDF, page 12" title="Yosemite trail guide" />
    </ChatSources>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <div className="w-full max-w-64">
      <Sources open />
    </div>
  ),
  base: <Sources />,
  stateLayout: 'pair',
  states: {
    open: <Sources open />,
    single: (
      <ChatSources className="w-full" label="Used 1 source">
        <ChatSource
          href="https://www.nps.gov/yose/planyourvisit/hdpermits.htm"
          title="Half Dome permits"
        />
      </ChatSources>
    ),
  },
}
