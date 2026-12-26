import { radioContract, type RadioIndicator, type RadioSize, themes } from '@atom63/ui-foundation'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
  Label,
  RadioGroupItem,
  RadioGroup,
  UIProvider,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ComponentProps } from 'react'

const meta = {
  title: 'UI React/Radio',
  component: RadioGroup,
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

const OPTIONS = [
  { value: 'list', label: 'List' },
  { value: 'grid', label: 'Grid' },
  { value: 'tree', label: 'Tree' },
]

/** The group's props, plus the item axes the Playground passes to every Radio. */
type RadioPlaygroundArgs = ComponentProps<typeof RadioGroup> & {
  indicator?: RadioIndicator
  size?: RadioSize
}

export const Playground: StoryObj<Meta<RadioPlaygroundArgs>> = {
  render: ({ indicator, size, ...args }) => (
    <RadioGroup aria-label="View" defaultValue="grid" {...args}>
      {OPTIONS.map(o => (
        <div key={o.value} style={{ alignItems: 'center', display: 'flex', gap: 8 }}>
          <RadioGroupItem
            id={`radio-${o.value}`}
            indicator={indicator}
            size={size}
            value={o.value}
          />
          <Label
            htmlFor={`radio-${o.value}`}
            style={{ color: 'var(--a63-text-primary)', cursor: 'pointer', fontSize: 14 }}
          >
            {o.label}
          </Label>
        </div>
      ))}
    </RadioGroup>
  ),
}

const SUMMARY = [
  { count: 6, label: 'All', value: 'all' },
  { count: 1, label: 'Succeeded', value: 'succeeded' },
  { count: 0, label: 'Refunded', value: 'refunded' },
  { count: 3, label: 'Failed', value: 'failed' },
]

/* Choice cards: a FieldLabel wrapping a Field turns each option into a card,
   and the checked one takes the --a63-choice-card-checked-* tokens. Here they
   are selectable summary tiles (a label over a count) that filter a table. */
export const ChoiceCards: Story = {
  render: () => (
    <RadioGroup
      aria-label="Show transactions"
      defaultValue="all"
      style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(4, minmax(0, 8rem))' }}
    >
      {SUMMARY.map(option => (
        <FieldLabel htmlFor={`summary-${option.value}`} key={option.value}>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>{option.label}</FieldTitle>
              <FieldDescription>{option.count}</FieldDescription>
            </FieldContent>
            <RadioGroupItem id={`summary-${option.value}`} value={option.value} />
          </Field>
        </FieldLabel>
      ))}
    </RadioGroup>
  ),
}

/* The same tiles with indicator="hidden": the card alone shows the choice, as
   in a dashboard's status filter. The radios stay focusable and announced. */
export const SummaryTiles: Story = {
  render: () => (
    <RadioGroup
      aria-label="Show transactions"
      defaultValue="all"
      style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(4, minmax(0, 8rem))' }}
    >
      {SUMMARY.map(option => (
        <FieldLabel htmlFor={`tile-${option.value}`} key={option.value}>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>{option.label}</FieldTitle>
              <FieldDescription>{option.count}</FieldDescription>
            </FieldContent>
            <RadioGroupItem id={`tile-${option.value}`} indicator="hidden" value={option.value} />
          </Field>
        </FieldLabel>
      ))}
    </RadioGroup>
  ),
}

export const States: Story = {
  render: () => (
    <div style={{ alignItems: 'center', display: 'flex', gap: 16 }}>
      <RadioGroup defaultValue="on" style={{ flexDirection: 'row', gap: 16 }}>
        <RadioGroupItem aria-label="Example radio option" value="off" />
        <RadioGroupItem aria-label="Example radio option" value="on" />
      </RadioGroup>
      <RadioGroup defaultValue="disabled-on" style={{ flexDirection: 'row', gap: 16 }}>
        <RadioGroupItem aria-label="Example radio option, disabled" disabled value="disabled-off" />
        <RadioGroupItem aria-label="Example radio option, disabled" disabled value="disabled-on" />
      </RadioGroup>
      <RadioGroup>
        <RadioGroupItem
          aria-label="Example radio option, invalid"
          aria-invalid="true"
          value="invalid"
        />
      </RadioGroup>
    </div>
  ),
}

/* The visual project hovers the first unchecked radio with the real pointer. */
export const Hover: Story = {
  render: States.render,
  parameters: { visualState: { hover: '[data-slot="radio"]:not([data-checked])' } },
}

/* The visual project tabs into the first group, which focuses its checked radio. */
export const FocusVisible: Story = {
  render: States.render,
  parameters: { visualState: { focusVisible: '[data-slot="radio"][data-checked]' } },
}

/* Captured with forced colors on (Windows High Contrast): a checked radio takes
   the system selection colours. */
export const ForcedColors: Story = { render: States.render }

export const Sizes: Story = {
  render: () => (
    <RadioGroup defaultValue="a" style={{ flexDirection: 'row', gap: 16 }}>
      {radioContract.sizes.map(size => (
        <RadioGroupItem aria-label="Example radio option" key={size} size={size} value={size} />
      ))}
    </RadioGroup>
  ),
}

/* Selection theming: the checked dot fills with --a63-selection-accent (= brand
   primary), following each theme + mode for free (same contract as Switch/Checkbox). */
export const Themes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div
              style={{
                alignItems: 'center',
                background: 'var(--a63-surface-panel)',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                gap: 12,
                padding: '0.75rem',
              }}
            >
              <span
                style={{
                  color: 'var(--a63-text-secondary)',
                  fontSize: 12,
                  width: 96,
                }}
              >
                {theme} / {mode}
              </span>
              <RadioGroup defaultValue="on" style={{ flexDirection: 'row', gap: 12 }}>
                <RadioGroupItem aria-label="Example radio option" value="off" />
                <RadioGroupItem aria-label="Example radio option" value="on" />
                <RadioGroupItem aria-label="Example radio option, disabled" disabled value="dis" />
              </RadioGroup>
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}

export const Endpoints: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      <UIProvider designLanguage="web" input="pointer">
        <EndpointRadios label="Web" />
      </UIProvider>
      <UIProvider designLanguage="ios" input="touch">
        <EndpointRadios label="iOS touch" />
      </UIProvider>
      <UIProvider density="compact" designLanguage="web" input="pointer">
        <EndpointRadios label="Compact extension" />
      </UIProvider>
    </div>
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(radioContract, null, 2)}
    </pre>
  ),
}

function EndpointRadios({ label }: { label: string }) {
  return (
    <div
      style={{
        alignItems: 'center',
        background: 'var(--a63-surface-panel)',
        color: 'var(--a63-text-primary)',
        display: 'flex',
        gap: 12,
        padding: 12,
      }}
    >
      <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12, width: 112 }}>{label}</span>
      <RadioGroup defaultValue="on" style={{ flexDirection: 'row', gap: 12 }}>
        <RadioGroupItem aria-label="Example radio option" value="off" />
        <RadioGroupItem aria-label="Example radio option" value="on" />
        <RadioGroupItem aria-label="Example radio option, disabled" disabled value="disabled" />
      </RadioGroup>
    </div>
  )
}
