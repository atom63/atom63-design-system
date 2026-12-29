import {
  Avatar,
  AvatarFallback,
  Button,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
  LoadingRegion,
  Skeleton,
} from '@atom63/ui-react'
import { useEffect, useState } from 'react'

const GUESTS = [
  { initials: 'ID', name: 'Ines Duarte', reply: 'Coming, and bringing dessert' },
  { initials: 'TM', name: 'Tomas Meyer', reply: 'Coming after eight' },
  { initials: 'PR', name: 'Priya Rao', reply: 'Not sure yet' },
]

function GuestPlaceholders() {
  return (
    <ItemGroup>
      {GUESTS.map(guest => (
        <Item key={guest.name}>
          <ItemMedia>
            <Skeleton className="size-8" shape="circle" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>
              <Skeleton className="w-28" shape="line" />
            </ItemTitle>
            <ItemDescription>
              <Skeleton className="w-44" shape="line" />
            </ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </ItemGroup>
  )
}

export default function LoadingRegionDemo() {
  const [load, setLoad] = useState<{ time: number } | null>({ time: 1600 })

  useEffect(() => {
    if (!load) return
    const timer = setTimeout(() => setLoad(null), load.time)
    return () => clearTimeout(timer)
  }, [load])

  return (
    <div className="grid w-full max-w-sm grid-cols-1 gap-group">
      <div className="flex items-center justify-between gap-item">
        <span className="font-medium">Guests</span>
        <div className="flex gap-item">
          <Button onClick={() => setLoad({ time: 120 })} size="sm" variant="outline">
            Fast load
          </Button>
          <Button onClick={() => setLoad({ time: 1600 })} size="sm" variant="outline">
            Slow load
          </Button>
        </div>
      </div>
      <LoadingRegion fallback={<GuestPlaceholders />} loading={load !== null}>
        <ItemGroup>
          {GUESTS.map(guest => (
            <Item key={guest.name}>
              <ItemMedia>
                <Avatar>
                  <AvatarFallback>{guest.initials}</AvatarFallback>
                </Avatar>
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{guest.name}</ItemTitle>
                <ItemDescription>{guest.reply}</ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      </LoadingRegion>
    </div>
  )
}
