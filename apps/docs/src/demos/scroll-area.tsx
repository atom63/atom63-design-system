import { ScrollArea } from '@atom63/ui-react'

const DEPARTURES = [
  { platform: 4, time: '08:12', town: 'Coimbra' },
  { platform: 2, time: '08:40', town: 'Aveiro' },
  { platform: 7, time: '09:05', town: 'Braga' },
  { platform: 1, time: '09:30', town: 'Porto' },
  { platform: 4, time: '10:12', town: 'Évora' },
  { platform: 3, time: '10:45', town: 'Faro' },
  { platform: 2, time: '11:20', town: 'Guimarães' },
  { platform: 6, time: '11:55', town: 'Viseu' },
  { platform: 1, time: '12:30', town: 'Beja' },
]

export default function ScrollAreaDemo() {
  return (
    <ScrollArea
      className="h-56 max-w-xs rounded-xl border border-border bg-background"
      orientation="vertical"
      scrollFade="vertical"
    >
      <ul className="m-0 grid list-none grid-cols-1 gap-group p-inset text-sm">
        {DEPARTURES.map(({ platform, time, town }) => (
          <li className="flex gap-group" key={time}>
            <span className="text-muted-foreground tabular-nums">{time}</span>
            <span className="grow font-medium">{town}</span>
            <span className="text-muted-foreground">Platform {platform}</span>
          </li>
        ))}
      </ul>
    </ScrollArea>
  )
}
