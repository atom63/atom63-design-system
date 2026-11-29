import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ChatComposer,
  ChatMessage,
  ChatMessageList,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
  Switch,
} from '@atom63/ui-react'
import { Chart } from '@atom63/ui-react/chart'
import { useId } from 'react'

/**
 * A small product composition (an assistant, a chart and a settings list) that
 * the landing page and the theme builder render under a theme to preview it.
 */
export function ShowcaseCards({ layout = 'columns' }: { layout?: 'columns' | 'stacked' }) {
  if (layout === 'stacked') {
    // Sized by its container, for a preview narrower than the page.
    return (
      <div className="@container">
        <div className="grid gap-3 @xl:grid-cols-2 @xl:gap-4">
          <div className="@xl:col-span-2">
            <AssistantCard />
          </div>
          <UsageCard />
          <SettingsCard />
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-3 md:grid-cols-[1.2fr_1fr] md:gap-4">
      <AssistantCard />
      <div className="flex flex-col gap-3 md:gap-4">
        <UsageCard />
        <SettingsCard />
      </div>
    </div>
  )
}

function AssistantCard() {
  return (
    <Card className="min-w-0" variant="elevated">
      <CardHeader>
        <CardTitle>Assistant</CardTitle>
        <CardDescription>Release notes draft</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col justify-between gap-4">
        <ChatMessageList>
          <ChatMessage from="user">Summarize what changed in the last beta.</ChatMessage>
          <ChatMessage from="assistant">
            Three things: Button keeps its label width and action rows wrap, selected items keep a
            steady weight, and status text now has public tokens. Nothing breaks for existing apps.
          </ChatMessage>
          <ChatMessage from="user">Draft the announcement in two sentences.</ChatMessage>
          <ChatMessage from="assistant" streaming>
            The new beta keeps buttons at their label width and gives status text its own public
            tokens.
          </ChatMessage>
        </ChatMessageList>
        <ChatComposer label="Message the assistant" placeholder="Ask a follow-up" />
      </CardContent>
    </Card>
  )
}

const usage = {
  categories: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  series: [
    { label: 'Agent runs', values: [42, 58, 51, 67, 74, 38, 33] },
    { label: 'Human edits', values: [21, 25, 30, 28, 32, 12, 9] },
  ],
}

function UsageCard() {
  return (
    <Card className="min-w-0" variant="elevated">
      <CardHeader>
        <CardTitle>This week</CardTitle>
        <CardDescription>Screens built with the system</CardDescription>
      </CardHeader>
      <CardContent>
        <Chart
          categories={usage.categories}
          categoryLabel="Day"
          label="Screens built per day"
          series={usage.series}
          size="sm"
          type="bar"
        />
      </CardContent>
    </Card>
  )
}

function SettingsCard() {
  return (
    <Card className="min-w-0" variant="elevated">
      <CardHeader>
        <CardTitle>Agent settings</CardTitle>
      </CardHeader>
      <CardContent>
        <ItemGroup>
          <SettingRow
            defaultChecked
            description="Show replies as they are written."
            title="Stream replies"
          />
          <SettingRow description="Cite the pages an answer uses." title="Show sources" />
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

function SettingRow({
  defaultChecked,
  description,
  title,
}: {
  defaultChecked?: boolean
  description: string
  title: string
}) {
  const id = useId()
  return (
    <Item size="sm">
      <ItemContent>
        <ItemTitle id={`${id}-title`}>{title}</ItemTitle>
        <ItemDescription id={`${id}-description`}>{description}</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Switch
          aria-describedby={`${id}-description`}
          aria-labelledby={`${id}-title`}
          defaultChecked={defaultChecked}
        />
      </ItemActions>
    </Item>
  )
}
