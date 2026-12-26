import { checkboxContract, themes } from '@atom63/ui-foundation'
import {
  Checkbox,
  CheckboxGroup,
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
  Label,
  UIProvider,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'UI React/Checkbox',
  component: Checkbox,
  argTypes: {
    size: { control: 'inline-radio', options: checkboxContract.sizes },
  },
  args: { size: 'md', 'aria-label': 'Example checkbox' },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = { args: { defaultChecked: true } }

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      <Checkbox aria-label="Example checkbox" />
      <Checkbox aria-label="Example checkbox, checked" defaultChecked />
      <Checkbox aria-label="Example checkbox, indeterminate" indeterminate />
      <Checkbox aria-label="Example checkbox, checked, disabled" defaultChecked disabled />
      <Checkbox aria-label="Example checkbox, disabled" disabled />
      <Checkbox aria-invalid aria-label="Example checkbox, invalid" />
      <Checkbox aria-invalid aria-label="Example checkbox, checked, invalid" defaultChecked />
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
      {checkboxContract.sizes.map(size => (
        <Checkbox aria-label="Example checkbox, checked" defaultChecked key={size} size={size} />
      ))}
    </div>
  ),
}

const CHANNELS = [
  { label: 'Email', value: 'email' },
  { label: 'Push notifications', value: 'push' },
  { label: 'Text messages', value: 'sms' },
]
const ROW = { alignItems: 'center', display: 'flex', gap: 'var(--a63-spacing-item)' } as const
const LABEL = { color: 'var(--a63-text-primary)', cursor: 'pointer' } as const

/* A group holds the checked values as one list. The parent box checks or
   clears every channel and shows the dash while only some are on. */
export const Group: Story = {
  render: () => (
    <CheckboxGroup
      allValues={CHANNELS.map(c => c.value)}
      aria-labelledby="cb-group-title"
      defaultValue={['email']}
    >
      {/* In a group with a parent box Base UI sets every box's id itself (the
          parent's aria-controls lists the children by it), so each label wraps
          its box instead of pointing at an id. */}
      <Label style={{ ...ROW, ...LABEL }}>
        <Checkbox parent />
        <span id="cb-group-title">All channels</span>
      </Label>
      {CHANNELS.map(c => (
        <Label
          key={c.value}
          style={{ ...ROW, ...LABEL, paddingInlineStart: 'var(--a63-spacing-section)' }}
        >
          <Checkbox value={c.value} />
          {c.label}
        </Label>
      ))}
    </CheckboxGroup>
  ),
}

/* A checkbox in context — the checked fill follows the brand primary. */
export const WithLabel: Story = {
  render: () => (
    <div style={{ alignItems: 'center', display: 'flex', gap: 8 }}>
      <Checkbox defaultChecked id="cb-updates" />
      <label
        htmlFor="cb-updates"
        style={{ color: 'var(--a63-text-primary)', cursor: 'pointer', fontSize: 14 }}
      >
        Email me about updates
      </label>
    </div>
  ),
}

/* Selection theming: the checked fill is --a63-selection-accent (= brand primary),
   so it follows each theme + mode for free (same contract as Switch). */
/* Multi-select cards with indicator="hidden": the checked cards carry the
   state, and each checkbox stays focusable and announced. */
export const HiddenIndicator: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8, gridTemplateColumns: 'repeat(3, minmax(0, 9rem))' }}>
      {[
        { checked: true, id: 'email', label: 'Email', detail: 'Daily digest' },
        { checked: false, id: 'push', label: 'Push', detail: 'Mentions only' },
        { checked: true, id: 'sms', label: 'SMS', detail: 'Security alerts' },
      ].map(option => (
        <FieldLabel htmlFor={`channel-${option.id}`} key={option.id}>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldTitle>{option.label}</FieldTitle>
              <FieldDescription>{option.detail}</FieldDescription>
            </FieldContent>
            <Checkbox
              defaultChecked={option.checked}
              id={`channel-${option.id}`}
              indicator="hidden"
            />
          </Field>
        </FieldLabel>
      ))}
    </div>
  ),
}

export const Themes: Story = {
  tags: ['no-visual'],
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div
              style={{
                alignItems: 'center',
                background: 'var(--a63-surface-panel)',
                borderRadius: '0.75rem',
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
              <Checkbox aria-label="Example checkbox" />
              <Checkbox aria-label="Example checkbox, checked" defaultChecked />
              <Checkbox aria-label="Example checkbox, indeterminate" indeterminate />
              <Checkbox aria-label="Example checkbox, checked, disabled" defaultChecked disabled />
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}

/* The same choice control reviewed against target host contexts. */
export const Endpoints: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {[
        {
          label: 'Web',
          props: { density: 'comfortable', designLanguage: 'web', input: 'pointer' } as const,
        },
        {
          label: 'iOS touch',
          props: { density: 'comfortable', designLanguage: 'ios', input: 'touch' } as const,
        },
        {
          label: 'Compact extension',
          props: {
            density: 'compact',
            designLanguage: 'web',
            input: 'pointer',
            surface: 'mauve',
          } as const,
        },
      ].map(endpoint => (
        <UIProvider key={endpoint.label} {...endpoint.props}>
          <div
            style={{
              alignItems: 'center',
              background: 'var(--a63-surface-panel)',
              borderRadius: 'var(--radius-lg)',
              color: 'var(--a63-text-primary)',
              display: 'flex',
              gap: 12,
              padding: '0.75rem',
            }}
          >
            <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12, width: 112 }}>
              {endpoint.label}
            </span>
            <Checkbox aria-label="Example checkbox" />
            <Checkbox aria-label="Example checkbox, checked" defaultChecked />
            <Checkbox aria-label="Example checkbox, indeterminate" indeterminate />
            <Checkbox aria-label="Example checkbox, checked, disabled" defaultChecked disabled />
          </div>
        </UIProvider>
      ))}
    </div>
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(checkboxContract, null, 2)}
    </pre>
  ),
}
