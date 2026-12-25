import {
  Button,
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMeta,
  ItemTitle,
  PageTitle,
  PageTitleBack,
} from '@atom63/ui-react'
import { Ellipsis, Plus } from 'lucide-react'

const TRIPS = [
  { days: '9 days', name: 'Kyoto in autumn', when: 'November 2026' },
  { days: '4 days', name: 'Lisbon with Ana', when: 'June 2026' },
  { days: '2 days', name: 'Point Reyes', when: 'March 2026' },
]

export default function PageTitleDemo() {
  return (
    <div className="isolate w-full max-w-sm overflow-hidden rounded-2xl border border-border bg-background">
      <PageTitle
        back={<PageTitleBack href="#home">Home</PageTitleBack>}
        meta="3 this year"
        title="Trips"
        trailing={
          <>
            <Button aria-label="New trip" size="icon-sm" tone="muted" variant="ghost">
              <Plus aria-hidden />
            </Button>
            <Button aria-label="More" size="icon-sm" tone="muted" variant="ghost">
              <Ellipsis aria-hidden />
            </Button>
          </>
        }
      />
      <div className="px-[var(--a63-page-gutter)] pb-section">
        <ItemGroup aria-label="Trips" variant="inset">
          {TRIPS.map(trip => (
            <Item key={trip.name} size="sm">
              <ItemContent>
                <ItemTitle>{trip.name}</ItemTitle>
                <ItemMeta>{trip.days}</ItemMeta>
                <ItemDescription>{trip.when}</ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
      </div>
    </div>
  )
}
