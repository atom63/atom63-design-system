import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemGroupLabel,
  ItemMedia,
  ItemTitle,
} from '@atom63/ui-react'
import { Laptop, Smartphone, Tablet } from 'lucide-react'

const DEVICES = [
  { hue: 'blue', icon: <Laptop aria-hidden />, name: 'MacBook Pro', seen: 'Lisbon, active now' },
  { hue: 'green', icon: <Smartphone aria-hidden />, name: 'iPhone', seen: 'Lisbon, 2 hours ago' },
  { hue: 'orange', icon: <Tablet aria-hidden />, name: 'iPad', seen: 'Porto, last Sunday' },
] as const

export default function ItemDemo() {
  return (
    <div className="w-full max-w-md">
      <ItemGroupLabel id="devices">Where you are signed in</ItemGroupLabel>
      <ItemGroup aria-labelledby="devices" variant="inset">
        {DEVICES.map(({ hue, icon, name, seen }) => (
          <Item key={name} size="sm">
            <ItemMedia hue={hue} variant="icon">
              {icon}
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{name}</ItemTitle>
              <ItemDescription>{seen}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button aria-label={`Sign out of ${name}`} size="sm" tone="muted" variant="ghost">
                Sign out
              </Button>
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </div>
  )
}
