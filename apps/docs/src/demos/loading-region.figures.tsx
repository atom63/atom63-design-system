import {
  Avatar,
  AvatarFallback,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  LoadingRegion,
  Skeleton,
} from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Guest({ loading = false }: { loading?: boolean }) {
  return (
    <LoadingRegion
      className="w-full max-w-64"
      fallback={
        <Item>
          <ItemMedia>
            <Skeleton className="size-8" shape="circle" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>
              <Skeleton className="w-24" shape="line" />
            </ItemTitle>
            <ItemDescription>
              <Skeleton className="w-32" shape="line" />
            </ItemDescription>
          </ItemContent>
        </Item>
      }
      loading={loading}
    >
      <Item>
        <ItemMedia>
          <Avatar>
            <AvatarFallback>ID</AvatarFallback>
          </Avatar>
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Ines Duarte</ItemTitle>
          <ItemDescription>Coming, and bringing dessert</ItemDescription>
        </ItemContent>
      </Item>
    </LoadingRegion>
  )
}

export const figures: ComponentFigures = {
  anatomy: <Guest />,
  base: <Guest />,
  states: { loading: <Guest loading /> },
}
