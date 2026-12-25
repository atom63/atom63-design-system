import { Checkbox, CheckboxGroup, Label } from '@atom63/ui-react'

const NOTICES = [
  { label: 'Comments on my files', value: 'comments' },
  { label: 'Someone mentions me', value: 'mentions' },
  { label: 'Weekly summary', value: 'summary' },
]

export default function CheckboxDemo() {
  return (
    <CheckboxGroup
      allValues={NOTICES.map(notice => notice.value)}
      aria-label="Email notifications"
      defaultValue={['comments', 'mentions']}
    >
      <Label>
        <Checkbox parent />
        Email notifications
      </Label>
      {NOTICES.map(({ label, value }) => (
        <Label className="ps-section font-normal" key={value}>
          <Checkbox value={value} />
          {label}
        </Label>
      ))}
    </CheckboxGroup>
  )
}
