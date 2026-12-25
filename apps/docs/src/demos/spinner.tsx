import { Spinner } from '@atom63/ui-react'
import { Check } from 'lucide-react'

export default function SpinnerDemo() {
  return (
    <div className="grid w-full max-w-xs grid-cols-1 gap-group text-sm">
      <h3 className="m-0 text-lg font-semibold">Setting up your studio</h3>
      <ul className="m-0 grid list-none grid-cols-1 gap-group p-0">
        <li className="flex items-center gap-item">
          <Check aria-hidden className="size-4" />
          Name and address saved
        </li>
        <li className="flex items-center gap-item">
          <Spinner aria-label="In progress" />
          Moving 214 photographs
        </li>
        <li className="flex items-center gap-item ps-6 text-muted-foreground">Invite the team</li>
      </ul>
    </div>
  )
}
