import { statContract, themes } from '@atom63/ui-foundation'
import { Card, Stat, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'UI React/Stat',
  component: Stat,
  args: {
    change: { direction: 'up', text: '+12.4%', tone: 'positive' },
    comparison: 'vs last month',
    label: 'Revenue',
    value: '$48,210',
  },
} satisfies Meta<typeof Stat>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Tones: Story = {
  render: args => (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
      {statContract.tones.map(tone => (
        <Card key={tone} padding="md">
          <Stat
            {...args}
            change={{ direction: tone === 'negative' ? 'down' : 'up', text: '4.2%', tone }}
            label={`Tone ${tone}`}
          />
        </Card>
      ))}
    </div>
  ),
}

export const KpiRow: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
      <Card padding="md">
        <Stat
          change={{ direction: 'up', text: '+12.4%', tone: 'positive' }}
          comparison="vs last month"
          label="Revenue"
          value="$48,210"
        />
      </Card>
      <Card padding="md">
        <Stat
          change={{ direction: 'up', text: '+86', tone: 'positive' }}
          comparison="vs last month"
          label="Active customers"
          value="1,284"
        />
      </Card>
      <Card padding="md">
        <Stat
          change={{ direction: 'up', text: '+0.3 pt', tone: 'negative' }}
          comparison="vs last month"
          label="Churn"
          value="2.4%"
        />
      </Card>
      <Card padding="md">
        <Stat label="Open invoices" value="37" />
      </Card>
    </div>
  ),
}

export const Themes: Story = {
  tags: ['no-visual'],
  render: args => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div style={{ background: 'var(--a63-surface-page)', padding: '0.75rem' }}>
              <Card padding="md">
                <Stat {...args} label={`${theme} / ${mode}`} />
              </Card>
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}
