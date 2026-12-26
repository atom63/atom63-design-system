import {
  comboboxContract,
  type ComboboxSize,
  inputContract,
  type InputVariant,
  themes,
} from '@atom63/ui-foundation'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
  ComboboxSeparator,
  ComboboxValue,
  Label,
  UIProvider,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'UI React/Combobox',
  component: Combobox,
  decorators: [
    Story => (
      <div style={{ padding: 'clamp(12px, 8vw, 48px)', width: 'min(320px, 100%)' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Combobox>

export default meta
type Story = StoryObj<typeof meta>

const timezones = [
  'Amsterdam',
  'Auckland',
  'Berlin',
  'Chicago',
  'Lisbon',
  'London',
  'New York',
  'Shanghai',
  'Singapore',
  'Tokyo',
]

const groupedTimezones = {
  Europe: ['Amsterdam', 'Berlin', 'Lisbon', 'London'],
  Americas: ['Chicago', 'New York'],
  Asia: ['Shanghai', 'Singapore', 'Tokyo'],
}

const labelStyle = { color: 'var(--a63-text-primary)' } as const
const fieldStyle = { display: 'grid', gap: 'var(--a63-spacing-item)' } as const

function List() {
  return (
    <ComboboxPopup>
      <ComboboxEmpty>No city found.</ComboboxEmpty>
      <ComboboxList>
        {(city: string) => (
          <ComboboxItem key={city} value={city}>
            {city}
          </ComboboxItem>
        )}
      </ComboboxList>
    </ComboboxPopup>
  )
}

function Single({
  defaultValue = null,
  disabled,
  invalid,
  open,
  showClear,
  size,
  variant,
}: {
  defaultValue?: string | null
  disabled?: boolean
  invalid?: boolean
  open?: boolean
  showClear?: boolean
  size?: ComboboxSize
  variant?: InputVariant
}) {
  return (
    <Combobox defaultOpen={open} defaultValue={defaultValue} disabled={disabled} items={timezones}>
      <ComboboxInput
        aria-label="Time zone"
        invalid={invalid}
        placeholder="Choose a city"
        showClear={showClear}
        size={size}
        variant={variant}
      />
      <List />
    </Combobox>
  )
}

function Multiple({
  defaultValue = ['Berlin', 'Tokyo'],
  open,
  size,
  variant,
}: {
  defaultValue?: string[]
  open?: boolean
  size?: ComboboxSize
  variant?: InputVariant
}) {
  return (
    <Combobox defaultOpen={open} defaultValue={defaultValue} items={timezones} multiple>
      <ComboboxChips showClear size={size} variant={variant}>
        <ComboboxValue>
          {(value: string[]) => (
            <>
              {value.map(city => (
                <ComboboxChip key={city}>{city}</ComboboxChip>
              ))}
              <ComboboxChipsInput
                aria-label="Clocks"
                placeholder={value.length ? '' : 'Add a city'}
              />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <List />
    </Combobox>
  )
}

/** One value: the field shows the chosen city; the list filters as you type. */
export const Playground: StoryObj<Meta<{ size?: ComboboxSize; variant?: InputVariant }>> = {
  argTypes: {
    size: { control: 'inline-radio', options: comboboxContract.sizes },
    variant: { control: 'inline-radio', options: inputContract.variants },
  },
  args: { size: comboboxContract.defaultSize, variant: comboboxContract.defaultVariant },
  render: ({ size, variant }) => (
    <div style={fieldStyle}>
      <Label htmlFor="combobox-playground" style={labelStyle}>
        Time zone
      </Label>
      <Combobox defaultValue="Lisbon" items={timezones}>
        <ComboboxInput
          id="combobox-playground"
          placeholder="Choose a city"
          showClear
          size={size}
          variant={variant}
        />
        <List />
      </Combobox>
    </div>
  ),
}

/** Open on load with the chosen city checked and a row highlighted, so the visual and axe
 *  runs capture the popup, its groups, the check and the highlight. */
export const MenuAnatomy: Story = {
  render: () => (
    <Combobox
      autoHighlight
      defaultOpen
      defaultValue="Berlin"
      items={Object.values(groupedTimezones).flat()}
    >
      <ComboboxInput aria-label="Time zone" placeholder="Choose a city" />
      <ComboboxPopup>
        <ComboboxEmpty>No city found.</ComboboxEmpty>
        <ComboboxList>
          {Object.entries(groupedTimezones).map(([region, cities], index) => (
            <ComboboxGroup key={region}>
              {index > 0 ? <ComboboxSeparator /> : null}
              <ComboboxGroupLabel>{region}</ComboboxGroupLabel>
              {cities.map(city => (
                <ComboboxItem key={city} value={city}>
                  {city}
                </ComboboxItem>
              ))}
            </ComboboxGroup>
          ))}
        </ComboboxList>
      </ComboboxPopup>
    </Combobox>
  ),
}

/** Several values (`multiple`): chosen cities show as chips, and the list stays open between
 *  picks. Backspace in the empty text box removes the last chip. */
export const MultipleValues: Story = {
  render: () => <Multiple />,
}

/** Several values with the list open: chosen rows carry the check. */
export const MultipleOpen: Story = {
  render: () => <Multiple open />,
}

/** Chips wrap onto more lines and the frame grows; the trigger stays put. */
export const ManyChips: Story = {
  render: () => (
    <Multiple defaultValue={['Amsterdam', 'Auckland', 'Berlin', 'Chicago', 'Singapore']} />
  ),
}

export const Disabled: Story = {
  render: () => <Single defaultValue="London" disabled />,
}

/** `invalid` (or `aria-invalid`, which FormControl sets) draws the danger edge. */
export const Invalid: Story = {
  render: () => <Single invalid />,
}

/** Both fields are Input's, so they take Input's variants: `default` for a form field, `filled`
 *  for a search or filter field on a page, `plain` inside a menu, popover or command palette. */
export const Variants: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--a63-spacing-group)' }}>
      {inputContract.variants.map(variant => (
        <div key={variant} style={{ display: 'grid', gap: 'var(--a63-spacing-tight)' }}>
          <Single defaultValue="Tokyo" showClear variant={variant} />
          <Multiple variant={variant} />
        </div>
      ))}
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--a63-spacing-group)' }}>
      {comboboxContract.sizes.map(size => (
        <div key={size} style={{ display: 'grid', gap: 'var(--a63-spacing-tight)' }}>
          <Single defaultValue="Tokyo" showClear size={size} />
          <Multiple size={size} />
        </div>
      ))}
    </div>
  ),
}

export const Themes: Story = {
  tags: ['no-visual'],
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--a63-spacing-item)' }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div
              style={{
                background: 'var(--a63-surface-panel)',
                borderRadius: 'var(--radius-lg)',
                color: 'var(--a63-text-primary)',
                display: 'grid',
                gap: 'var(--a63-spacing-item)',
                padding: 'var(--a63-spacing-inset)',
              }}
            >
              <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12 }}>
                {theme} / {mode}
              </span>
              <Single defaultValue="Lisbon" />
              <Multiple />
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(comboboxContract, null, 2)}
    </pre>
  ),
}
