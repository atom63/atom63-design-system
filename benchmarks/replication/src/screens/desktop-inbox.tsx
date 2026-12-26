import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Field,
  FieldLabel,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemMeta,
  ItemTitle,
  SearchField,
  Separator,
  Tabs,
  TabsList,
  TabsTrigger,
  Textarea,
  UIProvider,
} from '@atom63/ui-react'
import type { AvatarHue } from '@atom63/ui-react'
import { AppView } from '@atom63/ui-react/layout'
import { Archive, Clock, MoreHorizontal, Paperclip, Star } from 'lucide-react'

const conversations: readonly {
  from: string
  hue: AvatarHue
  initials: string
  preview: string
  subject: string
  time: string
  unread: boolean
}[] = [
  {
    from: 'Priya Raman',
    hue: 'blue',
    initials: 'PR',
    preview: 'The export still times out when I pick more than a year of data.',
    subject: 'Export keeps timing out',
    time: '10:42',
    unread: true,
  },
  {
    from: 'Tom Becker',
    hue: 'amber',
    initials: 'TB',
    preview: 'Could you resend the invoice for October? Our finance team lost it.',
    subject: 'October invoice',
    time: '10:15',
    unread: true,
  },
  {
    from: 'Lena Fischer',
    hue: 'violet',
    initials: 'LF',
    preview: 'Thanks, that fixed it. Closing this from my side.',
    subject: 'SSO login loop',
    time: '9:58',
    unread: false,
  },
  {
    from: 'Diego Alvarez',
    hue: 'green',
    initials: 'DA',
    preview: 'Is there a way to add a second admin without a new seat?',
    subject: 'Second admin',
    time: '9:30',
    unread: false,
  },
  {
    from: 'Mei Tanaka',
    hue: 'pink',
    initials: 'MT',
    preview: 'The mobile app shows yesterday’s numbers until I pull to refresh.',
    subject: 'Stale numbers on mobile',
    time: 'Yesterday',
    unread: true,
  },
  {
    from: 'Sam Okoye',
    hue: 'teal',
    initials: 'SO',
    preview: 'We would like to move to annual billing next month.',
    subject: 'Annual billing',
    time: 'Yesterday',
    unread: false,
  },
  {
    from: 'Ana Costa',
    hue: 'orange',
    initials: 'AC',
    preview: 'Attached the CSV that fails to import, row 212 looks odd.',
    subject: 'CSV import error',
    time: 'Mon',
    unread: false,
  },
  {
    from: 'Jamal Wright',
    hue: 'indigo',
    initials: 'JW',
    preview: 'Loving the new dashboard. One small request about the legend.',
    subject: 'Dashboard legend',
    time: 'Mon',
    unread: false,
  },
  {
    from: 'Eva Novak',
    hue: 'red',
    initials: 'EN',
    preview: 'Our webhook stopped receiving events after the update.',
    subject: 'Webhook events missing',
    time: 'Sun',
    unread: false,
  },
]

function ListPane() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-center gap-2">
          <h1 className="text-title-3-strong">Inbox</h1>
          <Badge variant="secondary">3 unread</Badge>
        </div>
        <SearchField aria-label="Search conversations" placeholder="Search" variant="filled" />
        <Tabs defaultValue="all">
          <TabsList size="sm" variant="underline">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread">Unread</TabsTrigger>
            <TabsTrigger value="assigned">Assigned to me</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <ItemGroup aria-label="Conversations" className="px-2 pb-2">
        {conversations.map((conversation, index) => (
          <Item
            key={conversation.subject}
            render={
              <a aria-current={index === 0 ? 'true' : undefined} href={`#${index}`}>
                <ItemMedia>
                  <Avatar hue={conversation.hue}>
                    <AvatarFallback>{conversation.initials}</AvatarFallback>
                  </Avatar>
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>
                    {conversation.unread ? <span className="sr-only">Unread: </span> : null}
                    {conversation.from}
                  </ItemTitle>
                  <ItemMeta>{conversation.time}</ItemMeta>
                  <ItemDescription className="line-clamp-1">
                    <span className="text-foreground">{conversation.subject}</span>
                    {' · '}
                    {conversation.preview}
                  </ItemDescription>
                </ItemContent>
              </a>
            }
            size="sm"
            unread={conversation.unread}
          />
        ))}
      </ItemGroup>
    </div>
  )
}

const thread = [
  {
    author: 'Priya Raman',
    body: [
      'Hi team,',
      'When I export the revenue report for more than twelve months, the download spins for a minute and then fails with “Request timed out”. Shorter ranges work fine. This started after last week’s update.',
      'Could you take a look? We need the full-year file for our board meeting on Friday.',
      'Thanks, Priya',
    ],
    hue: 'blue',
    initials: 'PR',
    time: 'Today, 10:42',
  },
  {
    author: 'You',
    body: [
      'Thanks Priya, I can reproduce it. I have passed it to engineering and will update you by end of day.',
    ],
    hue: 'neutral',
    initials: 'ME',
    time: 'Today, 10:50',
  },
] as const satisfies readonly {
  author: string
  body: readonly string[]
  hue: AvatarHue
  initials: string
  time: string
}[]

function DetailPane() {
  return (
    <div className="flex min-h-full flex-col gap-6 p-6">
      <header className="flex items-start gap-4">
        <h2 className="text-title-2-strong min-w-0">Export keeps timing out</h2>
        <div
          className="ms-auto flex items-center gap-1"
          role="toolbar"
          aria-label="Conversation actions"
        >
          <Button aria-label="Star" size="icon-sm" tone="muted" variant="ghost">
            <Star aria-hidden />
          </Button>
          <Button aria-label="Snooze" size="icon-sm" tone="muted" variant="ghost">
            <Clock aria-hidden />
          </Button>
          <Button aria-label="Archive" size="icon-sm" tone="muted" variant="ghost">
            <Archive aria-hidden />
          </Button>
          <Button aria-label="More actions" size="icon-sm" tone="muted" variant="ghost">
            <MoreHorizontal aria-hidden />
          </Button>
        </div>
      </header>

      <div className="flex items-center gap-3">
        <Avatar hue="blue" size="lg">
          <AvatarFallback>PR</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col">
          <span className="font-medium">Priya Raman</span>
          <span className="text-muted-foreground text-sm">
            priya@northwind.example · Northwind Studio
          </span>
        </div>
        <div className="ms-auto flex gap-2">
          <Badge variant="info">Open</Badge>
          <Badge variant="warning">High priority</Badge>
        </div>
      </div>

      <Separator />

      <ol aria-label="Messages" className="flex flex-col gap-6">
        {thread.map(message => (
          <li className="flex gap-3" key={message.time}>
            <Avatar hue={message.hue} size="sm">
              <AvatarFallback>{message.initials}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <div className="flex items-baseline gap-2 text-sm">
                <span className="font-medium">{message.author}</span>
                <span className="text-muted-foreground ms-auto">{message.time}</span>
              </div>
              <div className="flex flex-col gap-3 text-sm">
                {message.body.map(paragraph => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ol>

      <form className="mt-auto flex flex-col gap-3" onSubmit={event => event.preventDefault()}>
        <Field>
          <FieldLabel htmlFor="reply">Reply to Priya</FieldLabel>
          <Textarea id="reply" placeholder="Write a reply…" rows={4} />
        </Field>
        <div className="flex items-center gap-2">
          <Button aria-label="Attach file" size="icon-sm" tone="muted" variant="ghost">
            <Paperclip aria-hidden />
          </Button>
          <Button className="ms-auto" type="button" variant="outline">
            Save draft
          </Button>
          <Button type="submit" variant="primary">
            Send reply
          </Button>
        </div>
      </form>
    </div>
  )
}

export function DesktopInbox() {
  return (
    <UIProvider density="compact">
      <AppView chrome="flush" panel={<ListPane />} panelLabel="Conversations" panelWidth="24rem">
        <DetailPane />
      </AppView>
    </UIProvider>
  )
}
