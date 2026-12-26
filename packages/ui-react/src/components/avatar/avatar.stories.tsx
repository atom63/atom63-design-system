import { avatarContract, themes } from '@atom63/ui-foundation'
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  UIProvider,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Sparkles, Wallet } from 'lucide-react'
import type { CSSProperties } from 'react'

const meta = {
  title: 'UI React/Avatar',
  component: Avatar,
  args: { size: 'md' },
  argTypes: { size: { control: 'inline-radio', options: avatarContract.sizes } },
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>

const SRC = 'https://i.pravatar.cc/80?img=12'

export const Playground: Story = {
  render: args => (
    <Avatar {...args}>
      <AvatarImage src={SRC} alt="Ada" />
      <AvatarFallback>AL</AvatarFallback>
    </Avatar>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div style={{ alignItems: 'center', display: 'flex', gap: 16 }}>
      <Avatar size="xs">
        <AvatarImage src={SRC} alt="Ada" />
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
      <Avatar size="sm">
        <AvatarImage src={SRC} alt="Ada" />
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
      <Avatar size="md">
        <AvatarImage src={SRC} alt="Ada" />
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
      <Avatar size="lg">
        <AvatarImage src={SRC} alt="Ada" />
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
    </div>
  ),
}

/* An icon fallback, such as an assistant's sparkle, sits in the filled circle at
   the control icon size for each size step. */
export const IconFallback: Story = {
  render: () => (
    <div style={{ alignItems: 'center', display: 'flex', gap: 16 }}>
      {avatarContract.sizes.map(size => (
        <Avatar key={size} size={size}>
          <AvatarFallback>
            <Sparkles aria-hidden />
          </AvatarFallback>
        </Avatar>
      ))}
    </div>
  ),
}

/* A hue tints the fallback with a category colour: a workspace or app mark in
   a sidebar header, or initials told apart by colour. */
export const Hues: Story = {
  render: () => (
    <div style={{ alignItems: 'center', display: 'flex', gap: 16 }}>
      <Avatar hue="blue" shape="square">
        <AvatarFallback>
          <Wallet aria-hidden />
        </AvatarFallback>
      </Avatar>
      <Avatar hue="green">
        <AvatarFallback>AO</AvatarFallback>
      </Avatar>
      <Avatar hue="amber">
        <AvatarFallback>MC</AvatarFallback>
      </Avatar>
      <Avatar hue="violet">
        <AvatarFallback>LS</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarFallback>NB</AvatarFallback>
      </Avatar>
    </div>
  ),
}

/* A 76px avatar stays a circle: the default reads --a63-avatar-radius (50%), and
   without that contract the fallback is --radius-pill, not the soft --radius-full. */
export const LargeCircle: Story = {
  render: () => (
    <div style={{ alignItems: 'center', display: 'flex', gap: 16 }}>
      <Avatar data-testid="contract" style={{ '--avatar-size': '76px' } as CSSProperties}>
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
      <Avatar
        data-testid="fallback"
        style={{ '--avatar-size': '76px', '--a63-avatar-radius': 'initial' } as CSSProperties}
      >
        <AvatarFallback>YZ</AvatarFallback>
      </Avatar>
    </div>
  ),
  play: ({ canvasElement }) => {
    const radius = (testId: string) => {
      const avatar = canvasElement.querySelector<HTMLElement>(`[data-testid="${testId}"]`)
      return avatar ? getComputedStyle(avatar).borderTopLeftRadius : null
    }
    const actual = [radius('contract'), radius('fallback')]
    if (actual[0] !== '50%' || actual[1] !== '9999px') {
      throw new Error(`Expected radii 50% and 9999px, got ${actual.join(' and ')}`)
    }
  },
}

/* shape="square" for organisations and apps; ring marks new activity. */
export const ShapesAndRing: Story = {
  render: () => (
    <div style={{ alignItems: 'center', display: 'flex', gap: 16 }}>
      <Avatar>
        <AvatarFallback>AL</AvatarFallback>
      </Avatar>
      <Avatar shape="square">
        <AvatarFallback>NW</AvatarFallback>
      </Avatar>
      <Avatar ring="unseen">
        <AvatarFallback>JL</AvatarFallback>
      </Avatar>
      <Avatar ring="unseen" shape="square" size="lg">
        <AvatarFallback>PS</AvatarFallback>
      </Avatar>
      <Avatar shape="square" size="xs">
        <AvatarFallback>A</AvatarFallback>
      </Avatar>
    </div>
  ),
}

/*
 * Story rings: unseen draws --a63-avatar-ring-fill, which a product can set to a
 * gradient of the category palette (see the content-colors rule); seen is a
 * thin border-coloured ring.
 */
export const StoryRings: Story = {
  render: () => (
    <div
      style={
        {
          '--a63-avatar-ring-fill':
            'conic-gradient(from 210deg, var(--a63-category-amber), var(--a63-category-orange), var(--a63-category-pink), var(--a63-category-purple), var(--a63-category-amber))',
          alignItems: 'flex-start',
          display: 'flex',
          gap: 20,
          padding: 8,
        } as CSSProperties
      }
    >
      {[
        { name: 'Your story', ring: 'unseen', initials: 'YZ' },
        { name: 'Ada', ring: 'unseen', initials: 'AD' },
        { name: 'Lin', ring: 'seen', initials: 'LI' },
        { name: 'Sam', ring: 'seen', initials: 'SA' },
      ].map(story => (
        <figure
          key={story.name}
          style={{
            alignItems: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            margin: 0,
          }}
        >
          <Avatar ring={story.ring as 'unseen' | 'seen'} size="lg">
            <AvatarFallback>{story.initials}</AvatarFallback>
          </Avatar>
          <figcaption style={{ fontSize: 12 }}>{story.name}</figcaption>
        </figure>
      ))}
    </div>
  ),
}

/* Fallback shows when no image resolves — the muted initials chip. */
export const Fallback: Story = {
  render: () => (
    <Avatar>
      <AvatarFallback>YZ</AvatarFallback>
    </Avatar>
  ),
}

/* A status Badge pinned to the corner, ringed against the page. */
export const WithBadge: Story = {
  render: () => (
    <Avatar>
      <AvatarImage src={SRC} alt="Ada" />
      <AvatarFallback>AL</AvatarFallback>
      <AvatarBadge label="Online" />
    </Avatar>
  ),
}

/* A stacked group with an overflow count. */
export const Group: Story = {
  render: () => (
    <AvatarGroup>
      <Avatar>
        <AvatarImage src="https://i.pravatar.cc/80?img=1" alt="One" />
        <AvatarFallback>1</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="https://i.pravatar.cc/80?img=2" alt="Two" />
        <AvatarFallback>2</AvatarFallback>
      </Avatar>
      <Avatar>
        <AvatarImage src="https://i.pravatar.cc/80?img=3" alt="Three" />
        <AvatarFallback>3</AvatarFallback>
      </Avatar>
      <AvatarGroupCount label="5 more people">+5</AvatarGroupCount>
    </AvatarGroup>
  ),
}

/* Right to left: the status badge pins to the bottom-start corner (the bottom
   left) and the group stacks from the right. */
export const RightToLeft: Story = {
  render: () => (
    <UIProvider dir="rtl">
      <div style={{ alignItems: 'center', display: 'flex', gap: 24 }}>
        <Avatar size="lg">
          <AvatarFallback>عل</AvatarFallback>
          <AvatarBadge label="متصل" />
        </Avatar>
        <AvatarGroup>
          <Avatar>
            <AvatarFallback>سم</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>نو</AvatarFallback>
          </Avatar>
          <AvatarGroupCount label="5 أشخاص آخرين">+5</AvatarGroupCount>
        </AvatarGroup>
      </div>
    </UIProvider>
  ),
  play: async ({ canvasElement }) => {
    const avatar = canvasElement.querySelector<HTMLElement>('[data-slot="avatar"]')
    const badge = avatar?.querySelector<HTMLElement>('[data-slot="avatar-badge"]')
    if (!avatar || !badge) throw new Error('Missing the avatar or its badge')
    const a = avatar.getBoundingClientRect()
    const b = badge.getBoundingClientRect()
    if (Math.abs(b.left - a.left) > 1)
      throw new Error(
        `The badge does not pin to the inline end (left) in RTL: ${b.left} vs ${a.left}`
      )
  },
}

/* The avatar frame, fallback chip and status badge across all 4 DS themes × light/dark. */
export const Themes: Story = {
  tags: ['no-visual'],
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={theme + mode} mode={mode} theme={theme}>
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
              <span style={{ fontSize: 12, color: 'var(--a63-text-secondary)', width: 96 }}>
                {theme} / {mode}
              </span>
              <Avatar>
                <AvatarImage src={SRC} alt="Ada" />
                <AvatarFallback>AL</AvatarFallback>
                <AvatarBadge label="Online" />
              </Avatar>
              <Avatar>
                <AvatarFallback>YZ</AvatarFallback>
              </Avatar>
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}

export const Endpoints: Story = {
  render: () => (
    <div
      style={{
        display: 'grid',
        gap: '1rem',
        gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))',
      }}
    >
      {[
        { label: 'web / pointer', props: { designLanguage: 'web', input: 'pointer' } as const },
        { label: 'ios / touch', props: { designLanguage: 'ios', input: 'touch' } as const },
        {
          label: 'extension / compact',
          props: { density: 'compact', designLanguage: 'web', input: 'pointer' } as const,
        },
      ].map(({ label, props }) => (
        <UIProvider key={label} {...props}>
          <div
            style={{
              background: 'var(--a63-surface-panel)',
              border: '1px solid var(--a63-border-subtle)',
              borderRadius: 'var(--radius-lg)',
              color: 'var(--a63-text-primary)',
              display: 'grid',
              gap: '0.75rem',
              padding: '1rem',
            }}
          >
            <span style={{ color: 'var(--a63-text-secondary)', fontSize: 12 }}>{label}</span>
            <AvatarGroup>
              <Avatar>
                <AvatarImage alt="Ada" src={SRC} />
                <AvatarFallback>AL</AvatarFallback>
              </Avatar>
              <Avatar>
                <AvatarFallback>YZ</AvatarFallback>
              </Avatar>
              <AvatarGroupCount label="3 more people">+3</AvatarGroupCount>
            </AvatarGroup>
          </div>
        </UIProvider>
      ))}
    </div>
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(avatarContract, null, 2)}
    </pre>
  ),
}
