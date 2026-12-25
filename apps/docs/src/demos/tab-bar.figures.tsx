import { TabBar } from '@atom63/ui-react'
import { CalendarDays, House, Inbox } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Bar({ current }: { current?: boolean }) {
  return (
    <TabBar
      className="w-full"
      items={[
        { current, href: '#today', icon: <House />, label: 'Today' },
        { href: '#calendar', icon: <CalendarDays />, label: 'Calendar' },
        { href: '#inbox', icon: <Inbox />, label: 'Inbox' },
      ]}
      tone="accent"
    />
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <TabBar
      className="w-full max-w-xs"
      items={[
        { current: true, href: '#today', icon: <House />, label: 'Today' },
        { href: '#calendar', icon: <CalendarDays />, label: 'Calendar' },
        { badge: 3, badgeLabel: '3 unread', href: '#inbox', icon: <Inbox />, label: 'Inbox' },
      ]}
    />
  ),
  base: <Bar />,
  states: { current: <Bar current /> },
}
