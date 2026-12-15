import { hoverCardContract } from '@atom63/ui-foundation'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { RefObject } from 'react'
import { PortalEndpoints, PortalThemes } from '../story-probes'

/* Shared preview body — the popup surface that reskins per theme. */
function CardBody() {
  return (
    <div style={{ display: 'grid', gap: 6 }}>
      <strong style={{ color: 'var(--a63-text-primary)' }}>You Zhang</strong>
      <span style={{ color: 'var(--a63-text-secondary)', fontSize: 13 }}>
        Design Engineer — builds the design system in code.
      </span>
    </div>
  )
}

const meta = {
  title: 'UI React/HoverCard',
  component: HoverCard,
} satisfies Meta<typeof HoverCard>

export default meta
type Story = StoryObj<typeof meta>

function OpenCardCell({ portalContainer }: { portalContainer: RefObject<HTMLDivElement | null> }) {
  return (
    <HoverCard defaultOpen>
      <HoverCardTrigger
        render={
          <a href="#a" style={{ color: 'var(--a63-text-accent)' }}>
            @atom63
          </a>
        }
      />
      <HoverCardContent portalContainer={portalContainer} side="right">
        <CardBody />
      </HoverCardContent>
    </HoverCard>
  )
}

/* The overlay-archetype popover (elevation from the --a63-overlay-shadow lever —
   themes reskin it, like the Select popup). It opens on load so the visual and
   axe runs capture the card; hovering the trigger opens it in an app. */
export const Playground: Story = {
  render: () => (
    <div style={{ padding: 80 }}>
      <HoverCard defaultOpen>
        <HoverCardTrigger
          render={
            <a href="#a" style={{ color: 'var(--a63-text-accent)' }}>
              @atom63
            </a>
          }
        />
        <HoverCardContent>
          <CardBody />
        </HoverCardContent>
      </HoverCard>
    </div>
  ),
}

/* Each popup stays inside its theme cell's portal container so the overlay
   inherits the same theme and endpoint context as its trigger. */
export const Themes: Story = {
  render: () => (
    <PortalThemes
      cellStyle={{ minHeight: 88 }}
      render={portalContainer => <OpenCardCell portalContainer={portalContainer} />}
    />
  ),
}

export const Endpoints: Story = {
  render: () => (
    <PortalEndpoints
      cellStyle={{ minHeight: 88 }}
      render={portalContainer => <OpenCardCell portalContainer={portalContainer} />}
    />
  ),
}

export const ContractMetadata: Story = {
  render: () => (
    <pre style={{ fontSize: 12, margin: 0, whiteSpace: 'pre-wrap' }}>
      {JSON.stringify(hoverCardContract, null, 2)}
    </pre>
  ),
}
