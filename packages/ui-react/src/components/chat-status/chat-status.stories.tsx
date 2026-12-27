import { chatStatusContract } from '@atom63/ui-foundation'
import {
  Button,
  ChatStatus,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Gauge, LogIn } from 'lucide-react'
import * as React from 'react'

import { ThemeMatrix } from '../story-probes'

const meta = {
  title: 'UI React/ChatStatus',
  component: ChatStatus,
  argTypes: {
    size: { control: 'inline-radio', options: chatStatusContract.sizes },
    status: { control: 'select', options: chatStatusContract.statuses },
  },
  args: { children: 'Reading the settings page', status: 'working' },
  decorators: [
    Story => (
      <div style={{ maxWidth: 420 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatStatus>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

function Lines({ size }: { size?: (typeof chatStatusContract.sizes)[number] }) {
  const action = (label: string) => (
    <Button size={size === 'sm' ? 'xs' : 'sm'} variant="outline">
      {label}
    </Button>
  )
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <ChatStatus action={action('Stop')} size={size}>
        Reading the settings page
      </ChatStatus>
      <ChatStatus size={size} status="waiting">
        Waiting for your approval
      </ChatStatus>
      <ChatStatus action={action('Continue')} size={size} status="stopped">
        You stopped this reply
      </ChatStatus>
      <ChatStatus action={action('Try again')} size={size} status="error">
        The connection dropped
      </ChatStatus>
      <ChatStatus action={action('Upgrade')} icon={<Gauge />} size={size} status="blocked">
        Daily limit used, resets at 9:00
      </ChatStatus>
      <ChatStatus action={action('Sign in')} icon={<LogIn />} size={size} status="blocked">
        Sign in to use the assistant
      </ChatStatus>
    </div>
  )
}

/** Every status, with the action that moves it on. */
export const Statuses: Story = { render: () => <Lines /> }

export const Small: Story = { render: () => <Lines size="sm" /> }

const work = ['Reading the settings page', 'Changing who can see it', 'Checking contrast']

function Running() {
  const [step, setStep] = React.useState(0)
  const [startedAt] = React.useState(() => Date.now())
  React.useEffect(() => {
    const timer = setInterval(() => setStep(now => (now + 1) % work.length), 2500)
    return () => clearInterval(timer)
  }, [])
  return <ChatStatus startedAt={startedAt}>{work[step] ?? ''}</ChatStatus>
}

/** The words change as the work moves on, and the seconds count. */
export const Working: Story = { tags: ['no-visual'], render: () => <Running /> }

/** The same words in a list of conversations, with `announce` off. */
export const InAList: Story = {
  render: () => (
    <ItemGroup aria-label="Conversations">
      {(
        [
          ['Poster for the spring show', 'working', 'Setting the title'],
          ['Landing page copy', 'waiting', 'Waiting for your approval'],
          ['Icon set', 'error', 'The connection dropped'],
        ] as const
      ).map(([title, status, words]) => (
        <Item key={title} size="sm">
          <ItemContent>
            <ItemTitle>{title}</ItemTitle>
            <ItemDescription>
              <ChatStatus announce={false} size="sm" status={status}>
                {words}
              </ChatStatus>
            </ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  ),
}

export const Themes: Story = {
  tags: ['no-visual'],
  render: () => (
    <ThemeMatrix>
      <Lines />
    </ThemeMatrix>
  ),
}
