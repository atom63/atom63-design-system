import { themes } from '@atom63/ui-foundation'
import { AgentRegion, Button, ChatStatus, Input, Label, Switch, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Hand } from 'lucide-react'
import * as React from 'react'

const meta = {
  title: 'UI React/AgentRegion',
  component: AgentRegion,
} satisfies Meta<typeof AgentRegion>

export default meta
type Story = StoryObj<typeof meta>

const STOPS = ['Project name', 'Weekly digest', 'Save']

/* Marks its controls one after the other, or stays on the one at `still`. */
function Form({ still }: { still?: number }): React.ReactElement {
  const id = React.useId()
  const [stops, setStops] = React.useState<readonly Element[]>([])
  const [at, setAt] = React.useState(still ?? 0)
  const [yours, setYours] = React.useState(false)
  const collect = React.useCallback((form: HTMLDivElement | null) => {
    if (form) setStops([...form.querySelectorAll('[data-stop]')])
  }, [])
  React.useEffect(() => {
    if (yours || still !== undefined) return
    const timer = setInterval(() => setAt(now => (now + 1) % STOPS.length), 1800)
    return () => clearInterval(timer)
  }, [still, yours])
  return (
    <div style={{ display: 'grid', gap: 24, inlineSize: 'min(320px, calc(100vw - 80px))' }}>
      <AgentRegion
        onTakeOver={yours ? undefined : () => setYours(true)}
        ref={collect}
        style={{ display: 'grid', gap: 16 }}
        target={yours ? null : (stops[at] ?? null)}
      >
        <div style={{ display: 'grid', gap: 8 }}>
          <Label htmlFor={`${id}-name`}>Project name</Label>
          <Input data-stop defaultValue="Atlas" id={`${id}-name`} />
        </div>
        <div style={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }}>
          <Label htmlFor={`${id}-digest`}>Weekly digest</Label>
          <Switch data-stop defaultChecked id={`${id}-digest`} />
        </div>
        <Button data-stop style={{ justifySelf: 'end' }}>
          Save
        </Button>
      </AgentRegion>
      <ChatStatus
        action={
          <Button onClick={() => setYours(!yours)} size="sm" variant="outline">
            {yours ? 'Let it go on' : 'Take over'}
          </Button>
        }
        icon={yours ? <Hand /> : undefined}
        status={yours ? 'stopped' : 'working'}
      >
        {yours ? 'You took over' : `Changing “${STOPS[at]}”`}
      </ChatStatus>
    </div>
  )
}

/* The marker goes from control to control. Press or type in the form, and the assistant stops. */
export const Playground: Story = {
  render: () => <Form />,
  tags: ['no-visual'],
}

/* On a field, a switch and a button: the marker takes each one's own corners. */
export const Targets: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 40 }}>
      {STOPS.map((stop, index) => (
        <Form key={stop} still={index} />
      ))}
    </div>
  ),
}

export const Themes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div style={{ background: 'var(--a63-surface-page)', padding: 24 }}>
              <Form still={0} />
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}
