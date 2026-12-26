import { tabBarContract, themes } from '@atom63/ui-foundation'
import { TabBar, type TabBarItem, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { House, Library, Search, Settings, User } from 'lucide-react'

const items: TabBarItem[] = [
  { href: '#home', icon: <House />, label: 'Home' },
  { href: '#search', icon: <Search />, label: 'Search' },
  { current: true, href: '#library', icon: <Library />, label: 'Library' },
  { href: '#profile', icon: <User />, label: 'Profile' },
  { href: '#settings', icon: <Settings />, label: 'Settings' },
]

const badgeItems: TabBarItem[] = [
  { href: '#home', icon: <House />, label: 'Home' },
  { badge: 120, href: '#search', icon: <Search />, label: 'Search' },
  {
    badge: 8,
    badgeLabel: '8 waiting',
    current: true,
    href: '#library',
    icon: <Library />,
    label: 'Library',
  },
  { badge: true, href: '#profile', icon: <User />, label: 'Profile' },
  { href: '#settings', icon: <Settings />, label: 'Settings' },
]

const meta = {
  title: 'UI React/TabBar',
  component: TabBar,
  argTypes: {
    tone: { control: 'inline-radio', options: tabBarContract.tones },
  },
  args: { items, tone: 'neutral' },
  decorators: [
    Story => (
      <div style={{ maxWidth: 390 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TabBar>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {}

export const Tones: Story = {
  render: args => (
    <div style={{ display: 'grid', gap: 16 }}>
      {tabBarContract.tones.map(tone => (
        <TabBar {...args} key={tone} label={`Main (${tone})`} tone={tone} />
      ))}
    </div>
  ),
}

export const LongLabels: Story = {
  args: {
    items: [
      { current: true, href: '#a', icon: <House />, label: 'Overview' },
      { href: '#b', icon: <Search />, label: 'Notifications and alerts' },
      { href: '#c', icon: <Library />, label: 'Collections' },
      { href: '#d', icon: <User />, label: 'Account settings' },
    ],
  },
}

/** A count on Library, a capped count on Search and a dot on Profile. */
export const Badges: Story = {
  args: {
    items: badgeItems,
  },
}

export const Themes: Story = {
  render: args => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <TabBar {...args} items={badgeItems} label={`Main (${theme} ${mode})`} />
          </UIProvider>
        ))
      )}
    </div>
  ),
}
