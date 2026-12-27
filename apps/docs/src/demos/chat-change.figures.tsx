import { ChatChange, ChatChangeDetail, type ChatChangeProps } from '@atom63/ui-react'
import { CalendarClock } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Change(props: Partial<ChatChangeProps>) {
  return (
    <ChatChange
      className="w-full"
      onCompareChange={() => {}}
      onRedo={() => {}}
      onUndo={() => {}}
      title="Moved the review to Thursday"
      {...props}
    >
      <ChatChangeDetail from="Wed 10:00" label="Starts" to="Thu 14:00" />
      <ChatChangeDetail from="30 min" label="Length" to="45 min" />
    </ChatChange>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <div className="w-full max-w-80">
      <Change defaultOpen media={<CalendarClock />} />
    </div>
  ),
  base: <Change />,
  stateLayout: 'pair',
  states: {
    // Only while the button is held.
    comparing: null,
    open: <Change defaultOpen />,
    undone: <Change status="undone" />,
  },
}
