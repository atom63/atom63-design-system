import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import {
  SequenceBlock,
  SequenceBody,
  SequenceMarker,
} from '../../foundations/sequence/sequence-block'

export type TimelineProps = {
  children: ReactNode
  className?: string
}

export type TimelineItemProps = {
  /** Date or label shown in the left column (e.g. a year). */
  date: ReactNode
  /** Bold heading for the event. */
  title: ReactNode
  children: ReactNode
  className?: string
}

/**
 * A single timeline event: date/label (left), a spine with a dot marker
 * (center), and the event card — title plus content (right). Static/SSR-safe.
 */
function TimelineItem({ date, title, children, className }: TimelineItemProps) {
  return (
    <li className={clsx('mdx-timeline-item', className)}>
      <div className="mdx-timeline-date" data-slot="mdx-timeline-date">
        {date}
      </div>
      <SequenceMarker>
        <span
          className="mdx-timeline-dot"
          data-slot="mdx-timeline-dot"
          data-testid="timeline-item-dot"
        />
      </SequenceMarker>
      <SequenceBody title={title}>{children}</SequenceBody>
    </li>
  )
}

/**
 * MDX `Timeline` block — a vertical event timeline. Wraps `Timeline.Item`
 * children in an ordered list with a date column, a dotted spine, and an event
 * card per item. Static/SSR-safe (no client interactivity or motion).
 */
function Timeline({ children, className }: TimelineProps) {
  return <SequenceBlock className={clsx('mdx-timeline', className)}>{children}</SequenceBlock>
}

Timeline.Item = TimelineItem

export { Timeline }
