import { previewCardContract } from '@atom63/ui-foundation'
import { PreviewCard, PreviewCardPopup, PreviewCardTrigger } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ComponentProps } from 'react'
import { PortalEndpoints, PortalThemes } from '../story-probes'

const meta = {
  title: 'UI React/PreviewCard',
  component: PreviewCard,
  decorators: [
    Story => (
      <div style={{ padding: 96, display: 'flex', justifyContent: 'center' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PreviewCard>

export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  render: () => (
    <p style={{ color: 'var(--a63-text-primary)' }}>
      Follow{' '}
      <PreviewCard>
        <PreviewCardTrigger
          render={
            <a
              href="https://atom63.io"
              style={{ color: 'var(--a63-text-accent)', textDecoration: 'underline' }}
            >
              @atom63
            </a>
          }
        />
        <PreviewCardPopup>
          <strong>ATOM63</strong>
          <span style={{ color: 'var(--a63-text-secondary)' }}>
            Design engineering, tokens, and a React-first design system.
          </span>
        </PreviewCardPopup>
      </PreviewCard>{' '}
      for more.
    </p>
  ),
}

export const Themes: Story = {
  render: () => (
    <PortalThemes render={portalContainer => <OpenCard portalContainer={portalContainer} />} />
  ),
}

export const Endpoints: Story = {
  render: () => (
    <PortalEndpoints render={portalContainer => <OpenCard portalContainer={portalContainer} />} />
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(previewCardContract, null, 2)}
    </pre>
  ),
}

type PortalContainer = ComponentProps<typeof PreviewCardPopup>['portalContainer']

function OpenCard({ portalContainer }: { portalContainer: PortalContainer }) {
  return (
    <PreviewCard defaultOpen>
      <PreviewCardTrigger
        render={
          <a
            href="https://atom63.io"
            style={{ color: 'var(--a63-text-accent)', textDecoration: 'underline' }}
          >
            @atom63
          </a>
        }
      />
      <PreviewCardPopup portalContainer={portalContainer}>
        <strong>ATOM63</strong>
        <span style={{ color: 'var(--a63-text-secondary)' }}>
          Design engineering, tokens, and a React-first design system.
        </span>
      </PreviewCardPopup>
    </PreviewCard>
  )
}
