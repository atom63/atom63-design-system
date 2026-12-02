import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  Button,
  ChatComposer,
  Message,
  MessageEvent,
  MessageList,
} from '@atom63/ui-react'
import { AppView } from '@atom63/ui-react/layout'
import { ChevronLeft, Phone, Plus } from 'lucide-react'
import type { ComponentProps } from 'react'

type Entry = Omit<ComponentProps<typeof Message>, 'label' | 'avatar'> & { text: string }

const thread: Entry[] = [
  { position: 'first', text: 'Morning! Did the sample boards arrive?', time: '9:02' },
  { position: 'last', text: 'The courier said before noon.', time: '9:02' },
  {
    direction: 'outgoing',
    position: 'first',
    text: 'Just got them. The oak looks warmer than in the photos.',
    time: '9:10',
  },
  {
    direction: 'outgoing',
    position: 'last',
    text: 'Sending you a picture in a bit',
    time: '9:10',
    status: 'read',
  },
  { position: 'first', text: 'Great, that is the one I hoped for.', time: '9:14' },
  { position: 'last', text: 'Can we lock the order today?', time: '9:14' },
  {
    direction: 'outgoing',
    text: 'Yes. I will confirm the quantities after lunch.',
    time: '9:20',
    status: 'delivered',
  },
  { text: 'Perfect, talk then 👍', time: '9:21' },
  { direction: 'outgoing', text: 'Thanks Jonas!', time: '9:22', status: 'sent' },
]

export function PhoneChat() {
  const jonas = (
    <Avatar size="sm">
      <AvatarFallback>JK</AvatarFallback>
    </Avatar>
  )
  return (
    <AppView
      barDividers="hidden"
      bottomBar={
        <div className="pb-[env(safe-area-inset-bottom)]">
          <ChatComposer
            attach={
              <Button aria-label="Add attachment" size="icon-sm" tone="muted" variant="ghost">
                <Plus aria-hidden />
              </Button>
            }
            label="Message"
            onSubmit={() => undefined}
            placeholder="Message"
            sendLabel="Send"
          />
        </div>
      }
      layout="phone"
      topBar={
        <>
          <Button aria-label="Back" className="-ms-2" size="icon" tone="muted" variant="ghost">
            <ChevronLeft aria-hidden />
          </Button>
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar>
              <AvatarFallback>JK</AvatarFallback>
              <AvatarBadge label="Online" />
            </Avatar>
            <div className="flex min-w-0 flex-col">
              <h1 className="text-body truncate font-semibold">Jonas Keller</h1>
              <span className="text-muted-foreground text-footnote">Online</span>
            </div>
          </div>
          <Button
            aria-label="Voice call"
            className="ms-auto -me-2"
            size="icon"
            tone="muted"
            variant="ghost"
          >
            <Phone aria-hidden />
          </Button>
        </>
      }
    >
      <div className="px-4 py-4">
        <MessageList aria-label="Messages with Jonas Keller">
          <MessageEvent>Today</MessageEvent>
          {thread.map(({ text, ...entry }, index) => (
            <Message
              avatar={entry.direction === 'outgoing' ? undefined : jonas}
              key={index}
              label={entry.direction === 'outgoing' ? 'You' : 'Jonas Keller'}
              {...entry}
            >
              {text}
            </Message>
          ))}
        </MessageList>
      </div>
    </AppView>
  )
}
