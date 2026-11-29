import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardContent,
  Field,
  FieldLabel,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  SearchField,
  Separator,
  Tabs,
  TabsList,
  TabsTab,
  Textarea,
  UIProvider,
} from '@atom63/ui-react'
import { AppView } from '@atom63/ui-react/layout'
import { Archive, Clock, MoreHorizontal, Paperclip, Reply, Star } from 'lucide-react'

const conversations = [
  {
    from: 'Priya Raman',
    initials: 'PR',
    preview: 'The export still times out when I pick more than a year of data.',
    subject: 'Export keeps timing out',
    time: '10:42',
    unread: true,
  },
  {
    from: 'Tom Becker',
    initials: 'TB',
    preview: 'Could you resend the invoice for October? Our finance team lost it.',
    subject: 'October invoice',
    time: '10:15',
    unread: true,
  },
  {
    from: 'Lena Fischer',
    initials: 'LF',
    preview: 'Thanks, that fixed it. Closing this from my side.',
    subject: 'SSO login loop',
    time: '9:58',
    unread: false,
  },
  {
    from: 'Diego Alvarez',
    initials: 'DA',
    preview: 'Is there a way to add a second admin without a new seat?',
    subject: 'Second admin',
    time: '9:30',
    unread: false,
  },
  {
    from: 'Mei Tanaka',
    initials: 'MT',
    preview: 'The mobile app shows yesterday’s numbers until I pull to refresh.',
    subject: 'Stale numbers on mobile',
    time: 'Yesterday',
    unread: true,
  },
  {
    from: 'Sam Okoye',
    initials: 'SO',
    preview: 'We would like to move to annual billing next month.',
    subject: 'Annual billing',
    time: 'Yesterday',
    unread: false,
  },
  {
    from: 'Ana Costa',
    initials: 'AC',
    preview: 'Attached the CSV that fails to import, row 212 looks odd.',
    subject: 'CSV import error',
    time: 'Mon',
    unread: false,
  },
  {
    from: 'Jamal Wright',
    initials: 'JW',
    preview: 'Loving the new dashboard. One small request about the legend.',
    subject: 'Dashboard legend',
    time: 'Mon',
    unread: false,
  },
  {
    from: 'Eva Novak',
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
          <Badge variant="muted">3 unread</Badge>
        </div>
        <SearchField aria-label="Search conversations" placeholder="Search" variant="filled" />
        <Tabs defaultValue="all">
          <TabsList size="sm" variant="underline">
            <TabsTab value="all">All</TabsTab>
            <TabsTab value="unread">Unread</TabsTab>
            <TabsTab value="assigned">Assigned to me</TabsTab>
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
                  <Avatar size="sm">
                    <AvatarFallback>{conversation.initials}</AvatarFallback>
                  </Avatar>
                </ItemMedia>
                <ItemContent>
                  {/* gap: Item has no unread (bold) state, so the title weight is set by hand. */}
                  {/* gap: Item has no meta slot beside the title, so the time and unread dot are a flex row. */}
                  <div className="flex items-center gap-2">
                    <ItemTitle className={conversation.unread ? 'font-semibold' : 'font-normal'}>
                      {conversation.from}
                    </ItemTitle>
                    <span className="text-muted-foreground ms-auto shrink-0 text-xs">
                      {conversation.time}
                    </span>
                  </div>
                  <span className="truncate text-sm">{conversation.subject}</span>
                  <ItemDescription className="line-clamp-1">{conversation.preview}</ItemDescription>
                </ItemContent>
                {conversation.unread ? (
                  <Badge aria-label="Unread" className="self-start" dot="blue" variant="outline" />
                ) : null}
              </a>
            }
            size="sm"
            /* gap: the neutral selected fill is the same muted grey as the AppView panel, so the selected row needs tone="accent" to show. */
            tone="accent"
          />
        ))}
      </ItemGroup>
    </div>
  )
}

function DetailPane() {
  return (
    <div className="flex flex-col gap-6 p-6">
      <header className="flex items-start gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <h2 className="text-title-2-strong">Export keeps timing out</h2>
          <div className="flex gap-2">
            <Badge variant="info">Open</Badge>
            <Badge variant="warning">High priority</Badge>
          </div>
        </div>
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
        <Avatar>
          <AvatarFallback>PR</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="font-medium">Priya Raman</span>
          <span className="text-muted-foreground text-sm">
            priya@northwind.example · Northwind Studio
          </span>
        </div>
        <span className="text-muted-foreground ms-auto text-sm">Today, 10:42</span>
      </div>

      <div className="flex flex-col gap-4 text-sm">
        <p>Hi team,</p>
        <p>
          When I export the revenue report for more than twelve months, the download spins for a
          minute and then fails with “Request timed out”. Shorter ranges work fine. This started
          after last week’s update.
        </p>
        <p>Could you take a look? We need the full-year file for our board meeting on Friday.</p>
        <p>Thanks, Priya</p>
      </div>

      <Card variant="filled" padding="none">
        <CardContent className="flex flex-col gap-2" padding="sm">
          <div className="flex items-center gap-2 text-sm">
            <Reply aria-hidden className="text-muted-foreground size-4" />
            <span className="font-medium">You</span>
            <span className="text-muted-foreground">replied · 10:50</span>
          </div>
          <p className="text-sm">
            Thanks Priya, I can reproduce it. I have passed it to engineering and will update you by
            end of day.
          </p>
        </CardContent>
      </Card>

      <Separator />

      <form className="flex flex-col gap-3" onSubmit={event => event.preventDefault()}>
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
