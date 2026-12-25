import { themes } from '@atom63/ui-foundation'
import { DestinationIndicator, DestinationLink, UIProvider } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'UI React/Destination Link',
  component: DestinationLink,
} satisfies Meta<typeof DestinationLink>

export default meta
type Story = StoryObj<typeof meta>

export const Internal: Story = {
  args: {
    children: (
      <>
        View project
        <DestinationIndicator className="size-4" kind="internal" />
      </>
    ),
    href: '#internal',
    kind: 'internal',
  },
}

export const External: Story = {
  args: {
    children: (
      <>
        View source
        <DestinationIndicator className="size-4" kind="external" />
      </>
    ),
    href: 'https://example.com',
    kind: 'external',
  },
}

/* Internal in dark mode, with the global on <html>, so portals are dark too. */
export const Dark: Story = { ...Internal, globals: { mode: 'dark' } }

/* A text link in running prose: the one variant that draws an underline. */
export const Inline: Story = {
  args: {
    ...Internal.args,
    variant: 'inline',
  },
}

/* Muted: footer and meta links that rest with the secondary text around them
   and come to full contrast on hover. */
export const Muted: Story = {
  args: { href: '#internal', kind: 'internal' },
  render: () => (
    <p style={{ color: 'var(--a63-text-secondary)', display: 'flex', gap: 16, margin: 0 }}>
      <span>Ada Lovelace · Portfolio</span>
      <DestinationLink href="mailto:ada@example.com" kind="internal" tone="muted">
        Email
      </DestinationLink>
      <DestinationLink href="https://example.com" kind="external" tone="muted">
        GitHub
      </DestinationLink>
    </p>
  ),
}

export const Themes: Story = {
  tags: ['no-visual'],
  args: { href: '#internal', kind: 'internal' },
  render: () => (
    <div style={{ display: 'grid', gap: 12 }}>
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <p style={{ background: 'var(--a63-surface-page)', margin: 0, padding: '0.75rem' }}>
              <DestinationLink href="#internal" kind="internal" variant="inline">
                View project
                <DestinationIndicator className="size-4" kind="internal" />
              </DestinationLink>{' '}
              <DestinationLink href="https://example.com" kind="external" variant="inline">
                View source
                <DestinationIndicator className="size-4" kind="external" />
              </DestinationLink>
            </p>
          </UIProvider>
        ))
      )}
    </div>
  ),
}
