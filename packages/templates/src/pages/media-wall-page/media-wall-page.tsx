import {
  Button,
  Card,
  LoadMoreTrigger,
  type LoadMoreTriggerState,
  PageTitle,
  SearchField,
  Skeleton,
} from '@atom63/ui-react'
import { Container, Page } from '@atom63/ui-react/layout'
import { MediaLightbox, type MediaLightboxItem, useMediaLightbox } from '@atom63/ui-react/media'
import { ImageOff, Images, SearchX } from 'lucide-react'
import { type ReactNode, useId, useMemo, useState } from 'react'

import { EmptyState } from '../../blocks/empty-state/empty-state'
import { type FilterChip, FilterChips } from '../../blocks/filter-chips/filter-chips'

export const template = {
  id: 'media-wall-page',
  kind: 'page',
  title: 'Media wall page',
  description:
    'Every picture in a collection, newest first and grouped by day: a large title, search and single-choice filter chips, a grid of pictures that open in a lightbox, and more loading as the page scrolls. Covers loading, empty, no-results and load-error states.',
  category: 'media',
  tags: [
    'gallery',
    'pictures',
    'photos',
    'grid',
    'wall',
    'lightbox',
    'filter',
    'search',
    'infinite scroll',
    'phone',
  ],
  readiness: 'ready',
} as const

export interface WallPicture {
  id: string
  title: string
  alt: string
  /** The filter values this picture belongs to, matched against the chips. */
  kinds: readonly string[]
  /** The grid's picture: an `<img>` at thumbnail size, or a drawn stand-in. */
  thumbnail: ReactNode
  /** The full-size picture the lightbox shows. */
  src?: string
  /** Content the lightbox shows instead of `src`, such as a drawn picture. */
  render?: ReactNode
}

export interface WallDay {
  id: string
  /** The day's heading: `Today`, `Tuesday, 1 December`. */
  label: string
  pictures: readonly WallPicture[]
}

export interface MediaWallPageProps {
  days: readonly WallDay[]
  /** The filter chips; the first is the one that keeps everything (`All`). */
  filters: readonly FilterChip[]
  /** `loading` before the first page arrives, `error` when it failed. */
  status?: 'error' | 'loading' | 'ready'
  /** The state of the next page, at the foot of the wall. */
  more?: Exclude<LoadMoreTriggerState, 'custom'>
  onRetry?: () => void
  title?: string
}

const columns = 'grid grid-cols-3 gap-tight @xl:grid-cols-4 @4xl:grid-cols-6 @xl:gap-item'

function SkeletonWall() {
  return (
    <div aria-hidden className="gap-section flex flex-col">
      {[0, 1].map(day => (
        <div className="flex flex-col gap-3" key={day}>
          <Skeleton className="h-4 w-24" />
          <div className={columns}>
            {Array.from({ length: 9 }, (_, tile) => (
              <Skeleton className="aspect-square rounded-md" key={tile} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/*
 * The page filters what it holds; a product that fetches per filter or query
 * keeps the same layout and moves the matching to its server. The lightbox
 * pages through the pictures in view, across days, in the order shown, and
 * returns to the tile it opened from.
 */
export function MediaWallPage({
  days,
  filters,
  more = 'hidden',
  onRetry,
  status = 'ready',
  title = 'Wall',
}: MediaWallPageProps) {
  const [filter, setFilter] = useState(filters[0]?.value ?? '')
  const [query, setQuery] = useState('')
  const headingPrefix = useId()

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const all = filters[0]?.value
    return days
      .map(day => ({
        ...day,
        pictures: day.pictures.filter(
          picture =>
            (filter === all || picture.kinds.includes(filter)) &&
            (needle === '' || picture.title.toLowerCase().includes(needle))
        ),
      }))
      .filter(day => day.pictures.length > 0)
  }, [days, filter, filters, query])

  const pictures = shown.flatMap(day => day.pictures)
  const items: MediaLightboxItem[] = pictures.map(picture => ({
    alt: picture.alt,
    id: picture.id,
    render: picture.render,
    src: picture.src,
    title: picture.title,
  }))
  const lightbox = useMediaLightbox(items.length)
  const total = days.reduce((sum, day) => sum + day.pictures.length, 0)
  const clear = () => {
    setFilter(filters[0]?.value ?? '')
    setQuery('')
  }

  let body: ReactNode
  if (status === 'loading') {
    body = <SkeletonWall />
  } else if (status === 'error') {
    body = (
      <EmptyState
        action={
          <Button onClick={onRetry} variant="outline">
            Try again
          </Button>
        }
        description="The pictures did not load. Check the connection and try again."
        icon={<ImageOff aria-hidden />}
        title="Could not load the wall"
      />
    )
  } else if (total === 0) {
    body = (
      <EmptyState
        description="Pictures appear here, newest first, as soon as they are published."
        icon={<Images aria-hidden />}
        title="No pictures yet"
      />
    )
  } else if (shown.length === 0) {
    body = (
      <EmptyState
        action={
          <Button onClick={clear} variant="outline">
            Clear filters
          </Button>
        }
        description="No picture matches this filter and search."
        icon={<SearchX aria-hidden />}
        title="No matching pictures"
      />
    )
  } else {
    let position = 0
    body = (
      <div className="gap-section flex flex-col">
        {shown.map(day => (
          <section
            aria-labelledby={`${headingPrefix}-${day.id}`}
            className="flex flex-col gap-3"
            key={day.id}
          >
            <h2 className="text-foreground text-sm font-semibold" id={`${headingPrefix}-${day.id}`}>
              {day.label}
            </h2>
            <ul className={columns}>
              {day.pictures.map(picture => {
                const index = position++
                return (
                  <li className="min-w-0" key={picture.id}>
                    <Card
                      aria-label={`View ${picture.title}`}
                      className="aspect-square w-full overflow-hidden"
                      padding="none"
                      render={
                        <button
                          onClick={event => lightbox.openAt(index, event.currentTarget)}
                          type="button"
                        />
                      }
                      variant="interactive"
                    >
                      {picture.thumbnail}
                    </Card>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
        <LoadMoreTrigger onRetry={onRetry} state={more} />
      </div>
    )
  }

  return (
    <Page className="pt-0">
      {/* One measure for the title and the wall, so their edges line up on a wide screen. */}
      <Container gap={0} maxWidth="wide" padding="none">
        <PageTitle
          display="large"
          meta={status === 'ready' ? `${total} pictures` : undefined}
          title={title}
        />
        <div className="gap-section @container flex flex-col px-(--a63-page-gutter)">
          <div className="flex flex-col gap-3">
            <SearchField
              aria-label="Search pictures"
              onValueChange={setQuery}
              placeholder="Search pictures"
              value={query}
            />
            <FilterChips
              aria-label="Filter pictures"
              chips={filters}
              onValueChange={setFilter}
              value={filter}
            />
          </div>
          {body}
        </div>
      </Container>
      <MediaLightbox
        index={lightbox.index}
        items={items}
        onIndexChange={lightbox.setIndex}
        onOpenChange={open => {
          if (!open) lightbox.close()
        }}
        open={lightbox.isOpen}
        origin={lightbox.origin}
        transition={lightbox.transition}
      />
    </Page>
  )
}
