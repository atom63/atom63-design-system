import {
  Avatar,
  AvatarFallback,
  Button,
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxValue,
  Field,
  FieldLabel,
  Textarea,
} from '@atom63/ui-react'

const TEAM = ['Ana Duarte', 'Ben Okafor', 'Chloe Martin', 'Daniel Kim', 'Elif Aydin']

const initials = (name: string) => name.replace(/[^A-Z]/g, '')

export default function ComboboxDemo() {
  return (
    <div className="grid w-full max-w-sm grid-cols-1 gap-group">
      <Field>
        <FieldLabel htmlFor="reviewers">Reviewers</FieldLabel>
        <Combobox defaultValue={['Ana Duarte', 'Daniel Kim']} items={TEAM} multiple>
          <ComboboxChips>
            <ComboboxValue>
              {(chosen: string[]) => (
                <>
                  {chosen.map(name => (
                    <ComboboxChip key={name}>{name}</ComboboxChip>
                  ))}
                  <ComboboxChipsInput
                    id="reviewers"
                    placeholder={chosen.length > 0 ? undefined : 'Add a teammate'}
                  />
                </>
              )}
            </ComboboxValue>
          </ComboboxChips>
          <ComboboxPopup>
            <ComboboxEmpty>Nobody by that name.</ComboboxEmpty>
            <ComboboxList>
              {(name: string) => (
                <ComboboxItem key={name} value={name}>
                  <Avatar size="xs">
                    <AvatarFallback>{initials(name)}</AvatarFallback>
                  </Avatar>
                  {name}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxPopup>
        </Combobox>
      </Field>
      <Field>
        <FieldLabel htmlFor="review-message">Message</FieldLabel>
        <Textarea id="review-message" placeholder="What should they look at?" rows={3} />
      </Field>
      <Button className="justify-self-end">Request review</Button>
    </div>
  )
}
