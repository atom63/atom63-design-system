import { widgetInsetClass, widgetTypeClass, type WidgetSize } from '@atom63/ui-react/widgets'
import {
  WidgetBlock,
  WidgetBlockContent,
  WidgetBlockFooter,
  WidgetBlockHeader,
  WidgetCard,
  WidgetCardContent,
  WidgetCardHeader,
  WidgetCardHeaderLeft,
  WidgetCardHeaderRight,
  WidgetCardRow,
  WidgetCardTextGroup,
  WidgetCardTitle,
  WidgetShell,
  WidgetText,
} from '@atom63/ui-react/widgets/primitives'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Activity, MapPin } from 'lucide-react'

import { FILL, MUTED, SingleWidget, WidgetFrame, WidgetTile } from '../stories/widget-frame'

function ActivityCard({ size }: { size: WidgetSize }) {
  return (
    <WidgetCard size={size} style={FILL}>
      <WidgetCardHeader>
        <WidgetCardHeaderLeft>
          <WidgetCardTitle icon={<Activity aria-hidden />}>Activity</WidgetCardTitle>
        </WidgetCardHeaderLeft>
      </WidgetCardHeader>
      <WidgetCardContent style={{ flex: 1, justifyContent: 'flex-end' }}>
        <WidgetText variant="display">42</WidgetText>
        <WidgetCardRow>
          <WidgetText tone="muted" variant="label">
            commits this week
          </WidgetText>
        </WidgetCardRow>
      </WidgetCardContent>
    </WidgetCard>
  )
}

const meta = {
  title: 'Widgets/Card',
  component: WidgetCard,
  args: { size: 'medium', children: null },
  render: ({ size }) => (
    <SingleWidget size={size}>
      <ActivityCard size={size} />
    </SingleWidget>
  ),
} satisfies Meta<typeof WidgetCard>

export default meta
type Story = StoryObj<typeof meta>

export const Small: Story = { args: { size: 'small' } }

export const Medium: Story = {}

export const Large: Story = { args: { size: 'large' } }

/** The three footprints side by side: 1x1, 2x1 and 2x2 on one grid. */
export const Footprints: Story = {
  render: () => (
    <WidgetFrame>
      <WidgetTile size="small">
        <ActivityCard size="small" />
      </WidgetTile>
      <WidgetTile size="small">
        <ActivityCard size="small" />
      </WidgetTile>
      <WidgetTile size="medium">
        <ActivityCard size="medium" />
      </WidgetTile>
      <WidgetTile size="large">
        <ActivityCard size="large" />
      </WidgetTile>
    </WidgetFrame>
  ),
}

/** Header start and end slots, with an action on the end. */
export const HeaderSlots: Story = {
  render: () => (
    <SingleWidget size="medium">
      <WidgetCard size="medium" style={FILL}>
        <WidgetCardHeader>
          <WidgetCardHeaderLeft>
            <WidgetCardTitle icon={<MapPin aria-hidden />}>Location</WidgetCardTitle>
          </WidgetCardHeaderLeft>
          <WidgetCardHeaderRight>
            <span className={widgetTypeClass('label')} style={MUTED}>
              Now
            </span>
          </WidgetCardHeaderRight>
        </WidgetCardHeader>
        <WidgetCardContent>
          <WidgetCardTextGroup>
            <span className={widgetTypeClass('headline', 'medium')}>Lisbon</span>
            <span className={widgetTypeClass('body', 'medium')} style={MUTED}>
              Clear, 24 degrees
            </span>
          </WidgetCardTextGroup>
        </WidgetCardContent>
      </WidgetCard>
    </SingleWidget>
  ),
}

/** A block stacks an optional header, a growing body and a pinned footer. */
export const Blocks: Story = {
  render: () => (
    <SingleWidget size="large">
      <WidgetCard size="large" style={FILL}>
        <WidgetBlock className={widgetInsetClass('large', 'face')}>
          <WidgetBlockHeader>
            <span className={widgetTypeClass('title', 'large')}>Reading list</span>
          </WidgetBlockHeader>
          <WidgetBlockContent>
            <span className={widgetTypeClass('body', 'large')} style={MUTED}>
              The block content grows to fill the space between the header and the footer.
            </span>
          </WidgetBlockContent>
          <WidgetBlockFooter>
            <span className={widgetTypeClass('label', 'large')} style={MUTED}>
              3 of 12
            </span>
          </WidgetBlockFooter>
        </WidgetBlock>
      </WidgetCard>
    </SingleWidget>
  ),
}

/** WidgetShell composes the card, header, title and content in one call. */
export const Shell: Story = {
  render: () => (
    <SingleWidget size="medium">
      <WidgetShell icon={<Activity aria-hidden />} size="medium" style={FILL} title="Activity">
        <span className={widgetTypeClass('body', 'medium')}>Shell content</span>
      </WidgetShell>
    </SingleWidget>
  ),
}

export const Dark: Story = {
  render: Footprints.render,
  globals: { mode: 'dark' },
}
