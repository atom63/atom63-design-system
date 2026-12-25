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
            <Skeleton className="my-[0.1875rem] h-3.5 w-24" shape="text" />
            <Skeleton className="my-1 h-3 w-32" shape="text" />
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
