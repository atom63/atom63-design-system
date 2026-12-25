import {
  Badge,
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemFooter,
  ItemGroup,
  ItemGroupDescription,
  ItemGroupLabel,
  ItemHeader,
  ItemMedia,
  ItemMeta,
  ItemSeparator,
  ItemTitle,
} from '@atom63/ui-react'
import { ChevronRight, Laptop } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Row({ current, selected }: { current?: boolean; selected?: boolean }) {
  return (
    <Item
      aria-current={current ? 'page' : undefined}
      data-selected={selected ? '' : undefined}
      // eslint-disable-next-line jsx-a11y/anchor-has-content -- Item puts the row inside the link.
      render={<a href="#macbook" />}
      size="sm"
    >
      <ItemMedia variant="icon">
        <Laptop aria-hidden />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>MacBook Pro</ItemTitle>
        <ItemDescription>Active now</ItemDescription>
      </ItemContent>
    </Item>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <div className="w-full">
      <ItemGroupLabel>Where you are signed in</ItemGroupLabel>
      <ItemGroup variant="inset">
        <Item>
          <ItemHeader>
            <Badge>This device</Badge>
          </ItemHeader>
          <ItemMedia hue="blue" variant="icon">
            <Laptop aria-hidden />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>MacBook Pro</ItemTitle>
            <ItemMeta>Now</ItemMeta>
            <ItemDescription>
              Lisbon. <a href="#not-you">Not you?</a>
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button aria-label="Details" size="icon-sm" tone="muted" variant="ghost">
              <ChevronRight aria-hidden />
            </Button>
          </ItemActions>
          <ItemFooter>
            <span className="text-sm text-muted-foreground">Signed in on 3 May</span>
          </ItemFooter>
        </Item>
        <ItemSeparator />
        <Item>
          <ItemContent>
            <ItemTitle>iPhone</ItemTitle>
          </ItemContent>
        </Item>
      </ItemGroup>
      <ItemGroupDescription>Sign out of any device you do not know.</ItemGroupDescription>
    </div>
  ),
  base: <Row />,
  states: { current: <Row current />, selected: <Row selected /> },
}
