import { numberFieldContract, themes } from '@atom63/ui-foundation'
import { Field, FieldLabel, NumberField, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'UI React/NumberField',
  component: NumberField,
  argTypes: {
    size: { control: 'inline-radio', options: numberFieldContract.sizes },
  },
  args: { 'aria-label': 'Seed', defaultValue: 28176, min: 0, size: 'md' },
} satisfies Meta<typeof NumberField>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  render: args => (
    <div style={{ inlineSize: '12rem' }}>
      <NumberField {...args} />
    </div>
  ),
}

/** With a visible label, as a form field. */
export const WithLabel: Story = {
  render: () => (
    <div style={{ inlineSize: '12rem' }}>
      <Field>
        <FieldLabel htmlFor="number-field-count">Count</FieldLabel>
        <NumberField defaultValue={6} id="number-field-count" max={48} min={1} />
      </Field>
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      {numberFieldContract.sizes.map(size => (
        <div key={size} style={{ inlineSize: '10rem' }}>
          <NumberField aria-label={`Value, ${size}`} defaultValue={12} size={size} />
        </div>
      ))}
    </div>
  ),
}

/** Without step buttons, for a dense row; arrow keys and the wheel still step. */
export const WithoutSteppers: Story = {
  render: () => (
    <div style={{ inlineSize: '6rem' }}>
      <NumberField
        aria-label="Scale"
        defaultValue={0.95}
        showSteppers={false}
        size="sm"
        step={0.05}
      />
    </div>
  ),
}

export const States: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, inlineSize: '12rem' }}>
      <NumberField aria-label="Disabled" defaultValue={4} disabled />
      <NumberField aria-label="Invalid" defaultValue={400} invalid max={100} />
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
                background: 'var(--a63-surface-page)',
                padding: '0.75rem',
                inlineSize: '14rem',
              }}
            >
              <NumberField aria-label={`${theme} / ${mode}`} defaultValue={28176} />
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}
