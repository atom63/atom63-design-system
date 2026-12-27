import { Kbd, KbdGroup } from '@atom63/ui-react'

const SHORTCUTS = [
  { keys: 'Mod+K', label: 'Search everything' },
  { keys: 'Shift+Mod+P', label: 'Preview the page' },
  { keys: 'Escape', label: 'Close the panel' },
]

export default function KbdDemo() {
  return (
    <dl className="m-0 grid w-full max-w-xs grid-cols-1 gap-group text-sm">
      {SHORTCUTS.map(({ keys, label }) => (
        <div className="flex items-center justify-between gap-group" key={label}>
          <dt>{label}</dt>
          <dd className="m-0">
            <KbdGroup keys={keys} />
          </dd>
        </div>
      ))}
      <div className="flex items-center justify-between gap-group">
        <dt>Go to inbox</dt>
        <dd className="m-0">
          <KbdGroup>
            <Kbd>G</Kbd>
            <Kbd>I</Kbd>
          </KbdGroup>
        </dd>
      </div>
    </dl>
  )
}
