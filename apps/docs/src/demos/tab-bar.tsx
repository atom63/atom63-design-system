import { Item, ItemContent, ItemGroup, ItemMeta, ItemTitle, TabBar } from '@atom63/ui-react'
import { CalendarDays, House, Inbox, UserRound } from 'lucide-react'

const TODAY = [
  { time: '9:30', title: 'Coffee with Mina' },
  { time: '11:00', title: 'Dentist' },
  { time: '18:45', title: 'Train to Porto' },
]

export default function TabBarDemo() {
  return (
    <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background">
      <ItemGroup aria-label="Today" className="py-item">
        {TODAY.map(event => (
          <Item key={event.title} size="sm">
            <ItemContent>
              <ItemTitle>{event.title}</ItemTitle>
              <ItemMeta>{event.time}</ItemMeta>
            </ItemContent>
          </Item>
        ))}
      </ItemGroup>
      <TabBar
        items={[
          { current: true, href: '#today', icon: <House />, label: 'Today' },
          { href: '#calendar', icon: <CalendarDays />, label: 'Calendar' },
          { badge: 3, badgeLabel: '3 unread', href: '#inbox', icon: <Inbox />, label: 'Inbox' },
          { href: '#you', icon: <UserRound />, label: 'You' },
        ]}
      />
    </div>
  )
}
