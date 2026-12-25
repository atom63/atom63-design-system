import {
  CopyButton,
  Field,
  FieldDescription,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@atom63/ui-react'

const INVITE = 'https://atom63.io/join/k7f2-spring'

export default function CopyButtonDemo() {
  return (
    <Field className="w-full max-w-sm">
      <FieldLabel htmlFor="invite-link">Invite link</FieldLabel>
      <InputGroup>
        <InputGroupInput id="invite-link" readOnly value={INVITE} />
        <InputGroupAddon align="inline-end">
          <CopyButton label="Copy invite link" size="icon-xs" tone="muted" value={INVITE} />
        </InputGroupAddon>
      </InputGroup>
      <FieldDescription>Anyone with the link can join the workspace until Friday.</FieldDescription>
    </Field>
  )
}
