import type { ChatApprovalStatus } from '@atom63/ui-foundation'
import { ChatApproval } from '@atom63/ui-react'
import { Trash2 } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Approval({ status }: { status?: ChatApprovalStatus }) {
  return (
    <ChatApproval className="w-full" icon={<Trash2 />} status={status} title="Delete 3 drafts?">
      They stay in the trash for 30 days.
    </ChatApproval>
  )
}

export const figures: ComponentFigures = {
  // A request shows the actions and an answered one the result, so the figure holds one of each.
  anatomy: (
    <div className="grid w-full grid-cols-1 gap-group">
      <Approval />
      <Approval status="allowed" />
    </div>
  ),
  base: <Approval />,
  stateLayout: 'pair',
  states: {
    allowed: <Approval status="allowed" />,
    denied: <Approval status="denied" />,
  },
}
