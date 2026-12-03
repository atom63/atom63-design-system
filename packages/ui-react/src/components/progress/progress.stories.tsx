import {
  progressContract,
  progressTones,
  type ProgressValueTone,
  themes,
} from '@atom63/ui-foundation'
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
  UIProvider,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ComponentProps } from 'react'

const meta = {
  title: 'UI React/Progress',
  component: Progress,
} satisfies Meta<typeof Progress>

export default meta
// Render-only stories: they build their own props, so no required args apply.
type Story = StoryObj

/** The Progress's props, plus the tone the Playground passes to its value readout. */
type ProgressPlaygroundArgs = ComponentProps<typeof Progress> & { valueTone?: ProgressValueTone }

export const Playground: StoryObj<Meta<ProgressPlaygroundArgs>> = {
  render: ({ value = 40, valueTone, ...args }) => (
    <div style={{ width: 280 }}>
      <Progress aria-label="Example progress" {...args} value={value}>
        <div style={{ alignItems: 'baseline', display: 'flex', justifyContent: 'space-between' }}>
          <ProgressLabel>Downloading</ProgressLabel>
          <ProgressValue tone={valueTone} />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </div>
  ),
}

/* Composed with a label + a live value readout. */
export const WithLabelAndValue: Story = {
  render: () => (
    <div style={{ width: 280 }}>
      <Progress aria-label="Example progress" value={68}>
        <div style={{ alignItems: 'baseline', display: 'flex', justifyContent: 'space-between' }}>
          <ProgressLabel>Downloading</ProgressLabel>
          <ProgressValue />
        </div>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </div>
  ),
}

export const Steps: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      {[0, 25, 50, 75, 100].map(v => (
        <Progress aria-label="Example progress" key={v} value={v} />
      ))}
    </div>
  ),
}

/* value={null} = indeterminate (the primitive drops the width binding). */
export const Indeterminate: Story = {
  render: () => (
    <div style={{ width: 280 }}>
      <Progress aria-label="Example progress" value={null} />
    </div>
  ),
}

/* tone sets the indicator: accent (the default) is the brand primary, neutral
   is the primary text colour on a muted track. */
export const Tones: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      {progressTones.map(tone => (
        <Progress aria-label={`${tone} tone`} key={tone} tone={tone} value={60} />
      ))}
    </div>
  ),
}

/* Captured with forced colors on (Windows High Contrast): the fill of both
   tones, and the indeterminate bar, paint in the system selection colour. */
export const ForcedColors: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      {progressTones.map(tone => (
        <Progress aria-label={`${tone} tone`} key={tone} tone={tone} value={60} />
      ))}
      <Progress aria-label="Indeterminate" value={null} />
    </div>
  ),
}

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
                borderRadius: 'var(--a63-surface-radius, var(--radius-lg))',
                color: 'var(--a63-text-primary)',
                display: 'flex',
                gap: 12,
                padding: '0.75rem',
              }}
            >
              <span style={{ fontSize: 12, color: 'var(--a63-text-secondary)', width: 96 }}>
                {theme} / {mode}
              </span>
              <div style={{ display: 'grid', gap: 10, width: 200 }}>
                <Progress aria-label="Example progress" value={68} />
                <Progress aria-label="Example progress" value={null} />
              </div>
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
        <EndpointProgress label="Web" />
      </UIProvider>
      <UIProvider designLanguage="ios" input="touch">
        <EndpointProgress label="iOS touch" />
      </UIProvider>
      <UIProvider density="compact" designLanguage="web" input="pointer">
        <EndpointProgress label="Compact extension" />
      </UIProvider>
    </div>
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(progressContract, null, 2)}
    </pre>
  ),
}

function EndpointProgress({ label }: { label: string }) {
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
      <span style={{ fontSize: 12, color: 'var(--a63-text-secondary)', width: 112 }}>{label}</span>
      <div style={{ width: 240 }}>
        <Progress aria-label="Example progress" value={68} />
      </div>
    </div>
  )
}
