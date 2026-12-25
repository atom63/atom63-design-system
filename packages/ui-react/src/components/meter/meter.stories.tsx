import { meterContract, type MeterValueTone, meterTones, themes } from '@atom63/ui-foundation'
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
  UIProvider,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ComponentProps } from 'react'

const meta = {
  title: 'UI React/Meter',
  component: Meter,
  args: { value: 38, max: 50 },
} satisfies Meta<typeof Meter>

export default meta
type Story = StoryObj<typeof meta>

/* A meter takes the width it is given; the stories cap it at a readable rail. */
const column = { display: 'grid', gap: 16, maxWidth: 320, width: '100%' } as const
const header = {
  alignItems: 'baseline',
  display: 'flex',
  gap: 'var(--a63-spacing-item)',
  justifyContent: 'space-between',
} as const

function StorageMeter({ used, total }: { used: number; total: number }) {
  return (
    <Meter getAriaValueText={() => `${used} of ${total} GB`} max={total} value={used}>
      <div style={header}>
        <MeterLabel>Storage</MeterLabel>
        <MeterValue tone="muted">{() => `${used} of ${total} GB`}</MeterValue>
      </div>
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </Meter>
  )
}

/** The Meter's props, plus the tone the Playground passes to its value readout. */
type MeterPlaygroundArgs = ComponentProps<typeof Meter> & { valueTone?: MeterValueTone }

export const Playground: StoryObj<Meta<MeterPlaygroundArgs>> = {
  args: { value: 38, max: 50, valueTone: 'muted' },
  render: ({ valueTone, ...args }) => (
    <div style={column}>
      <Meter {...args}>
        <div style={header}>
          <MeterLabel>Storage</MeterLabel>
          <MeterValue tone={valueTone}>{() => `${args.value} of ${args.max ?? 100} GB`}</MeterValue>
        </div>
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
    </div>
  ),
}

/* Levels a meter reports: a quota in its own unit, a share formatted by the locale, and
   a battery, whose value text is the default: the share of the range as a percentage. */
export const Levels: Story = {
  render: () => (
    <div style={column}>
      <StorageMeter total={50} used={38} />
      <Meter format={{ style: 'percent' }} max={1} value={0.72}>
        <div style={header}>
          <MeterLabel>Monthly tokens</MeterLabel>
          <MeterValue tone="muted" />
        </div>
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
      <Meter value={12}>
        <div style={header}>
          <MeterLabel>Battery</MeterLabel>
          <MeterValue tone="muted" />
        </div>
        <MeterTrack>
          <MeterIndicator />
        </MeterTrack>
      </Meter>
    </div>
  ),
}

/* tone sets the indicator: neutral (the default) is the primary text colour on a muted
   track, accent is the brand primary, for a meter that is one of the view's accent cues. */
export const Tones: Story = {
  render: () => (
    <div style={column}>
      {meterTones.map(tone => (
        <Meter aria-label={`${tone} tone`} key={tone} tone={tone} value={60} />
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
                background: 'var(--a63-surface-panel)',
                borderRadius: 'var(--a63-surface-radius, var(--radius-lg))',
                color: 'var(--a63-text-primary)',
                display: 'grid',
                gap: 8,
                padding: '0.75rem',
              }}
            >
              <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12 }}>
                {theme} / {mode}
              </span>
              <div style={column}>
                <StorageMeter total={50} used={38} />
              </div>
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
      {JSON.stringify(meterContract, null, 2)}
    </pre>
  ),
}
