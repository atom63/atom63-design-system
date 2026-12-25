import {
  Button,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMeta,
  ItemTitle,
} from '@atom63/ui-react'
import { AppView } from '@atom63/ui-react/layout'
import { Archive, Inbox, PenLine, Send, Star } from 'lucide-react'

const FOLDERS = [
  { icon: Inbox, name: 'Inbox' },
  { icon: Star, name: 'Starred' },
  { icon: Send, name: 'Sent' },
  { icon: Archive, name: 'Archive' },
]

const MESSAGES = [
  { from: 'Ines Duarte', subject: 'Final cut of the Lisbon film', time: '9:41' },
  { from: 'Studio Holm', subject: 'Invoice for the March shoot', time: '8:15' },
  { from: 'Theo Park', subject: 'Two locations for Friday', time: 'Mon' },
  { from: 'Amara Osei', subject: 'Notes on the opening titles', time: 'Mon' },
]

export default function AppViewDemo() {
  return (
    <AppView
      className="h-96 w-full max-w-2xl rounded-xl border border-border"
      chrome="flush"
      panel={
        <nav aria-label="Folders" className="grid grid-cols-1 gap-tight p-item">
          {FOLDERS.map(({ icon: Icon, name }) => (
            <Button
              aria-current={name === 'Inbox' ? 'page' : undefined}
              className="justify-start"
              key={name}
              size="sm"
              tone={name === 'Inbox' ? undefined : 'muted'}
              variant={name === 'Inbox' ? 'secondary' : 'ghost'}
            >
              <Icon aria-hidden />
              {name}
            </Button>
          ))}
        </nav>
      }
      panelLabel="Folders"
      panelWidth="11rem"
      topBar={
        <>
          <strong className="flex-1 text-sm font-semibold">Inbox</strong>
          <Button size="sm">
            <PenLine aria-hidden />
            Write
          </Button>
        </>
      }
    >
      <ItemGroup className="p-item">
        {MESSAGES.map(({ from, subject, time }) => (
          <Item key={subject} size="sm">
            <ItemContent>
              <ItemTitle>{from}</ItemTitle>
              <ItemDescription>{subject}</ItemDescription>
            </ItemContent>
            <ItemMeta>{time}</ItemMeta>
          </Item>
        ))}
      </ItemGroup>
    </AppView>
  )
}
