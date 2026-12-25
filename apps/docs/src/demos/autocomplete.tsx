import {
  Autocomplete,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
  Field,
  FieldLabel,
  Textarea,
} from '@atom63/ui-react'
import { MapPin } from 'lucide-react'

const PLACES = [
  'Bologna, Italy',
  'Lisbon, Portugal',
  'Oaxaca, Mexico',
  'Porto, Portugal',
  'Portland, United States',
  'Portree, Scotland',
  'Seoul, South Korea',
]

export default function AutocompleteDemo() {
  return (
    <div className="grid w-full max-w-sm grid-cols-1 gap-group">
      <Field>
        <FieldLabel htmlFor="place">Where to?</FieldLabel>
        <Autocomplete defaultValue="Lisbon, Portugal" items={PLACES}>
          <AutocompleteInput
            id="place"
            placeholder="A city or a place"
            showClear
            startAddon={<MapPin aria-hidden />}
          />
          <AutocompletePopup>
            <AutocompleteEmpty>No match. We’ll search the map instead.</AutocompleteEmpty>
            <AutocompleteList>
              {(place: string) => (
                <AutocompleteItem key={place} value={place}>
                  {place}
                </AutocompleteItem>
              )}
            </AutocompleteList>
          </AutocompletePopup>
        </Autocomplete>
      </Field>
      <Field>
        <FieldLabel htmlFor="trip-notes">Notes</FieldLabel>
        <Textarea id="trip-notes" placeholder="Dates, people, must-sees" rows={3} />
      </Field>
    </div>
  )
}
