import { type WidgetSize, WidgetGrid, WidgetViewport } from '@atom63/ui-react/widgets'
import {
  WidgetCard,
  WidgetCardContent,
  WidgetCardHeader,
  WidgetCardHeaderLeft,
  WidgetCardTitle,
  WidgetText,
} from '@atom63/ui-react/widgets/primitives'
import { SectionHeader } from '@atom63/ui-react/layout'
import { Link } from '@tanstack/react-router'
import { BriefcaseBusiness, Clock, PenLine } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'

import { resume } from '../../content/resume'
import { formatDate, posts } from '../../content/writing'
import { portfolio } from '../../portfolio.config'

function Tile({
  children,
  icon,
  size,
  title,
}: {
  children: ReactNode
  icon: ReactNode
  size: WidgetSize
  title: string
}) {
  return (
    <WidgetViewport size={size}>
      <WidgetCard className="size-full" size={size}>
        <WidgetCardHeader>
          <WidgetCardHeaderLeft>
            <WidgetCardTitle icon={icon}>{title}</WidgetCardTitle>
          </WidgetCardHeaderLeft>
        </WidgetCardHeader>
        <WidgetCardContent className="flex-1 justify-end">{children}</WidgetCardContent>
      </WidgetCard>
    </WidgetViewport>
  )
}

function useNow(intervalMs: number): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  return now
}

/* Four tracks on a wide screen, two on a phone; widget tracks are fixed, not fluid. */
function useColumns(): number {
  const query = '(min-width: 48rem)'
  const [wide, setWide] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = () => setWide(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])
  return wide ? 4 : 2
}

/**
 * A board of small widgets built on @atom63/ui-react/widgets: the time where you are,
 * what you do now and your latest post. Add a tile by composing a WidgetCard.
 */
export function WidgetBoard() {
  const now = useNow(30_000)
  const columns = useColumns()
  const current = resume.experience.find(role => role.end === null)
  const latest = posts[0]

  return (
    <div className="grid grid-cols-1 gap-6">
      <SectionHeader level={2} title="Right now" variant="secondary" />
      <WidgetGrid columns={columns} gap={12}>
        <Tile icon={<Clock aria-hidden />} size="small" title="Local time">
          <WidgetText variant="display">
            {now.toLocaleTimeString('en', {
              hour: '2-digit',
              hourCycle: 'h23',
              minute: '2-digit',
              timeZone: portfolio.person.timeZone,
            })}
          </WidgetText>
          <WidgetText tone="muted" variant="label">
            {portfolio.person.location.split(',')[0]}
          </WidgetText>
        </Tile>
        <Tile icon={<BriefcaseBusiness aria-hidden />} size="small" title="Now">
          <WidgetText variant="headline">{current?.company ?? 'Open to work'}</WidgetText>
          <WidgetText tone="muted" variant="label">
            {current?.title}
          </WidgetText>
        </Tile>
        {latest ? (
          <Tile icon={<PenLine aria-hidden />} size="medium" title="Latest writing">
            <WidgetText
              className="hover:underline"
              render={<Link params={{ slug: latest.slug }} to="/writing/$slug" />}
              variant="headline"
            >
              {latest.title}
            </WidgetText>
            <WidgetText tone="muted" variant="label">
              {formatDate(latest.date)}
            </WidgetText>
          </Tile>
        ) : null}
      </WidgetGrid>
    </div>
  )
}
