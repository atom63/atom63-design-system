import {
  Button,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  LoadingRegion,
  Skeleton,
  Spinner,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'

const meta = {
  title: 'UI React/LoadingRegion',
  component: LoadingRegion,
  args: { fallback: <Spinner />, loading: true },
} satisfies Meta<typeof LoadingRegion>

export default meta
type Story = StoryObj<typeof meta>

const people = ['Ada Park', 'Noor Haddad', 'Liu Wen']

function PeopleSkeleton() {
  return (
    <ItemGroup>
      {people.map(name => (
        <Item key={name}>
          <ItemMedia>
            <Skeleton shape="circle" style={{ height: 32, width: 32 }} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle style={{ width: '45%' }}>
              <Skeleton shape="line" style={{ width: '100%' }} />
            </ItemTitle>
            <ItemDescription>
              <Skeleton shape="line" style={{ width: '70%' }} />
            </ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  )
}

function People() {
  return (
    <ItemGroup>
      {people.map(name => (
        <Item key={name}>
          <ItemMedia variant="icon">{name.charAt(0)}</ItemMedia>
          <ItemContent>
            <ItemTitle>{name}</ItemTitle>
            <ItemDescription>Joined this week</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  )
}

/* A slow load: the skeletons show once the load has taken longer than the delay. */
export const Playground: Story = {
  args: { fallback: <PeopleSkeleton />, loading: true },
  render: args => (
    <LoadingRegion {...args} style={{ width: 320 }}>
      <People />
    </LoadingRegion>
  ),
}

/* Load it fast and slow: the 150ms load shows no skeleton at all, and the 350ms one, which ends
   just after the skeletons appear, keeps them long enough to read. */
export const FastAndSlow: Story = {
  tags: ['no-visual'],
  render: function FastAndSlowStory() {
    const [load, setLoad] = useState<{ ms: number } | null>(null)
    useEffect(() => {
      if (!load) return
      const timer = setTimeout(() => setLoad(null), load.ms)
      return () => clearTimeout(timer)
    }, [load])
    return (
      <div style={{ display: 'grid', gap: 'var(--a63-spacing-group)', width: 320 }}>
        <div style={{ display: 'flex', gap: 'var(--a63-spacing-item)' }}>
          {[150, 350, 2000].map(ms => (
            <Button key={ms} onClick={() => setLoad({ ms })} size="sm">
              {ms}ms
            </Button>
          ))}
        </div>
        <LoadingRegion fallback={<PeopleSkeleton />} loading={load !== null}>
          <People />
        </LoadingRegion>
      </div>
    )
  },
}

/* A Spinner waits the same way, and is announced at once. */
export const WithSpinner: Story = {
  render: () => (
    <LoadingRegion fallback={<Spinner />} loading>
      Content
    </LoadingRegion>
  ),
}
