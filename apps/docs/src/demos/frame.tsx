import {
  Badge,
  Button,
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from '@atom63/ui-react'

const DOMAINS = [
  { name: 'holmstudio.com', note: 'Main address', state: 'Live' },
  { name: 'shop.holmstudio.com', note: 'Points to the store', state: 'Waiting for DNS' },
]

export default function FrameDemo() {
  return (
    <Frame className="w-full max-w-md">
      <FrameHeader>
        <FrameTitle>Domains</FrameTitle>
        <FrameDescription>Where people find the site.</FrameDescription>
      </FrameHeader>
      {DOMAINS.map(({ name, note, state }) => (
        <FramePanel className="flex items-center justify-between gap-group" key={name}>
          <div className="min-w-0">
            <p className="m-0 truncate text-sm font-medium">{name}</p>
            <p className="m-0 text-sm text-muted-foreground">{note}</p>
          </div>
          <Badge variant={state === 'Live' ? 'success' : 'warning'}>{state}</Badge>
        </FramePanel>
      ))}
      <FrameFooter className="flex justify-end">
        <Button size="sm" variant="outline">
          Add a domain
        </Button>
      </FrameFooter>
    </Frame>
  )
}
