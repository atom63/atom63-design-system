import { Checkbox, Input, Label } from '@atom63/ui-react'

export default function LabelDemo() {
  return (
    <div className="grid w-full max-w-xs grid-cols-1 gap-group">
      <div className="grid grid-cols-1 gap-item">
        <Label htmlFor="work-email">Work email</Label>
        <Input autoComplete="email" defaultValue="mina@studio.co" id="work-email" type="email" />
      </div>
      <Label>
        <Checkbox defaultChecked />
        Keep me signed in on this Mac
      </Label>
    </div>
  )
}
