import { Kbd, KbdGroup } from '@atom63/ui-react'
import { ArrowBigUp, Command } from 'lucide-react'

const SHORTCUTS = [
  { keys: [<Command aria-label="Command" key="mod" />, 'K'], label: 'Search everything' },
  {
    keys: [
      <Command aria-label="Command" key="mod" />,
      <ArrowBigUp aria-label="Shift" key="shift" />,
      'N',
    ],
    label: 'New project',
  },
  { keys: ['G', 'I'], label: 'Go to inbox' },
  { keys: ['Esc'], label: 'Close the panel' },
]

export default function KbdDemo() {
  return (
    <dl className="m-0 grid w-full max-w-xs grid-cols-1 gap-group text-sm">
      {SHORTCUTS.map(({ keys, label }) => (
        <div className="flex items-center justify-between gap-group" key={label}>
          <dt>{label}</dt>
          <dd className="m-0">
            <KbdGroup>
              {keys.map((key, index) => (
                <Kbd key={index}>{key}</Kbd>
              ))}
            </KbdGroup>
          </dd>
        </div>
      ))}
    </dl>
  )
}
