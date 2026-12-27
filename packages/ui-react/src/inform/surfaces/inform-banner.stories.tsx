import { InformBanner } from '@atom63/ui-react/inform/surfaces'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactElement } from 'react'

/**
 * A caller's own glyph, which replaces the severity glyph. It has to differ from
 * the built-in info glyph, or these stories would show nothing the `Info` and
 * `Dismissable` stories do not. Decorative: the message text carries the meaning.
 */
function WrenchGlyph(): ReactElement {
  return (
    <svg aria-hidden fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path
        d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9l-3.8 3.8Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const meta = {
  title: 'Inform/Banner',
  component: InformBanner,
  args: {
    body: 'Design system work in progress — you may experience issues.',
  },
} satisfies Meta<typeof InformBanner>

export default meta
type Story = StoryObj<typeof meta>

export const Info: Story = {}

export const WithTitle: Story = {
  args: { title: 'Heads up' },
}

export const Warning: Story = {
  args: { severity: 'warning', title: 'Scheduled maintenance' },
}

export const Danger: Story = {
  args: { severity: 'error', title: 'Something is broken' },
}

export const Success: Story = {
  args: { severity: 'success', title: 'All clear' },
}

export const Dismissable: Story = {
  args: { dismissable: true },
}

/*
 * Wrapping cases. A banner centres its row, which is unambiguous on one line —
 * but once the message wraps, "centred" and "aligned to the first line" stop
 * agreeing, and the dismiss control has to pick one.
 */
const WRAPPING_DECORATOR = [
  (Story: () => ReactElement): ReactElement => (
    <div style={{ maxWidth: '28rem' }}>
      <Story />
    </div>
  ),
]

export const WithLeadingIcon: Story = {
  args: { icon: <WrenchGlyph /> },
}

export const WithLeadingIconAndDismiss: Story = {
  args: { icon: <WrenchGlyph />, dismissable: true },
}

export const WithLeadingIconTwoLines: Story = {
  args: {
    icon: <WrenchGlyph />,
    dismissable: true,
    body: 'Design system work in progress — you may experience issues while the tokens and component contracts are still settling.',
  },
  decorators: WRAPPING_DECORATOR,
}

export const TwoLinesDismissable: Story = {
  args: {
    dismissable: true,
    body: 'Design system work in progress — you may experience issues while the tokens and component contracts are still settling.',
  },
  decorators: WRAPPING_DECORATOR,
}

export const ManyLinesDismissable: Story = {
  args: {
    dismissable: true,
    body: 'Design system work in progress — you may experience issues while the tokens, component contracts, and the OS63 windowing primitives are still settling into their final shape across every surface.',
  },
  decorators: WRAPPING_DECORATOR,
}

export const TwoLinesWithTitleDismissable: Story = {
  args: {
    dismissable: true,
    title: 'Heads up',
    body: 'Design system work in progress — you may experience issues while the tokens and component contracts are still settling.',
  },
  decorators: WRAPPING_DECORATOR,
}

export const WithActions: Story = {
  args: {
    actions: [
      {
        id: 'read',
        label: 'Read the notes',
        onSelect: () => undefined,
        variant: 'primary',
      },
    ],
  },
}

/* The severities side by side in dark mode, so visual regression covers dark. */
export const Dark: Story = {
  render: args => (
    <div style={{ display: 'grid', gap: 'var(--a63-space-3)' }}>
      {(['info', 'success', 'warning', 'error'] as const).map(severity => (
        <InformBanner
          {...args}
          dismissable
          key={severity}
          severity={severity}
          title={severity.charAt(0).toUpperCase() + severity.slice(1)}
        />
      ))}
    </div>
  ),
  globals: { mode: 'dark' },
}
