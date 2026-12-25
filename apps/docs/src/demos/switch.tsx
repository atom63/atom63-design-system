import { Label, Switch } from '@atom63/ui-react'

const SETTINGS = [
  { id: 'sound', label: 'Sound effects', on: true },
  { id: 'haptics', label: 'Haptic feedback', on: true },
  { id: 'captions', label: 'Live captions', on: false },
]

export default function SwitchDemo() {
  return (
    <div className="grid w-full max-w-xs grid-cols-1 gap-group">
      {SETTINGS.map(setting => (
        <div className="flex items-center justify-between gap-group" key={setting.id}>
          <Label htmlFor={setting.id}>{setting.label}</Label>
          <Switch defaultChecked={setting.on} id={setting.id} />
        </div>
      ))}
    </div>
  )
}
