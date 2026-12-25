import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardMedia,
  CardTitle,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemGroupLabel,
  ItemMedia,
  ItemTitle,
  PageTitle,
  Skeleton,
} from '@atom63/ui-react'
import { Container, Page } from '@atom63/ui-react/layout'
import { ChevronRight, FolderOpen, FolderX } from 'lucide-react'
import { type ReactNode, useId } from 'react'

import { EmptyState } from '../../blocks/empty-state/empty-state'

export const template = {
  id: 'collections-page',
  kind: 'page',
  title: 'Collections page',
  description:
    'The phone-first index of a media library: a large title, a card per collection with a four-picture mosaic cover, then each collection as an inset grouped list of its projects, one row per project with a thumbnail, a status line and a chevron. Covers loading, empty and load-error states.',
  category: 'media',
  tags: [
    'collections',
    'albums',
    'projects',
    'library',
    'mosaic',
    'cover',
    'inset',
    'grouped list',
    'gallery',
    'phone',
  ],
  readiness: 'ready',
} as const

export interface CollectionProject {
  id: string
  title: string
  /** One line under the title: `24 pictures · Step 2 of 4`. */
  description: string
  href: string
  /** The row's picture: an `<img>` at thumbnail size, or a drawn stand-in. */
  thumbnail: ReactNode
}

export interface Collection {
  id: string
  title: string
  /** The card's line under the title: `3 projects · 86 pictures`. */
  summary: string
  href: string
  /** Up to four pictures for the mosaic cover; empty cells stay blank. */
  covers: readonly ReactNode[]
  projects: readonly CollectionProject[]
}

export interface CollectionsPageProps {
  collections: readonly Collection[]
  /** `loading` before the first page arrives, `error` when it failed. */
  status?: 'error' | 'loading' | 'ready'
  onRetry?: () => void
  title?: string
}

const cardColumns = 'grid grid-cols-2 gap-3 @2xl:grid-cols-3 @4xl:grid-cols-4'

/* Four cells, two by two; a collection with fewer pictures shows blank cells. */
function Mosaic({ covers }: { covers: readonly ReactNode[] }) {
  return (
    <div aria-hidden className="bg-muted grid aspect-square grid-cols-2 grid-rows-2 gap-px">
      {[0, 1, 2, 3].map(cell => (
        <div className="bg-muted min-h-0 min-w-0 overflow-hidden" key={cell}>
          {covers[cell]}
        </div>
      ))}
    </div>
  )
}

function SkeletonCollections() {
  return (
    <div aria-hidden className="gap-section flex flex-col">
      <div className={cardColumns}>
        {[0, 1, 2, 3].map(card => (
          <div className="gap-item flex flex-col" key={card}>
            <Skeleton className="aspect-square rounded-lg" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
      <div className="gap-item flex flex-col">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-40 rounded-lg" />
      </div>
    </div>
  )
}

/*
 * The cards jump to a collection; the grouped lists below them open a project
 * directly, so a phone reaches any project in one tap without paging through
 * the collection first. Rows and cards are links: a product with a hash or
 * client router passes its own link through `render`.
 */
export function CollectionsPage({
  collections,
  onRetry,
  status = 'ready',
  title = 'Projects',
}: CollectionsPageProps) {
  const headingPrefix = useId()
  const projectCount = collections.reduce((sum, item) => sum + item.projects.length, 0)

  let body: ReactNode
  if (status === 'loading') {
    body = <SkeletonCollections />
  } else if (status === 'error') {
    body = (
      <EmptyState
        action={
          <Button onClick={onRetry} variant="outline">
            Try again
          </Button>
        }
        description="The collections did not load. Check the connection and try again."
        icon={<FolderX aria-hidden />}
        title="Could not load the collections"
      />
    )
  } else if (collections.length === 0) {
    body = (
      <EmptyState
        description="A collection appears here as soon as its first project starts."
        icon={<FolderOpen aria-hidden />}
        title="No collections yet"
      />
    )
  } else {
    body = (
      <div className="gap-section flex flex-col">
        <ul aria-label="Collections" className={cardColumns}>
          {collections.map(collection => (
            <li className="min-w-0" key={collection.id}>
              <Card
                className="h-full overflow-hidden"
                padding="none"
                render={({ children, ...props }) => (
                  <a {...props} href={collection.href}>
                    {children}
                  </a>
                )}
                variant="interactive"
              >
                <CardMedia>
                  <Mosaic covers={collection.covers} />
                </CardMedia>
                <CardContent padding="sm">
                  <CardTitle lineClamp={1}>{collection.title}</CardTitle>
                  <CardDescription lineClamp={1}>{collection.summary}</CardDescription>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
        {collections.map(collection => {
          const headingId = `${headingPrefix}-${collection.id}`
          return (
            <section aria-labelledby={headingId} key={collection.id}>
              {/* eslint-disable-next-line jsx-a11y/heading-has-content -- ItemGroupLabel passes its children into the h2 */}
              <ItemGroupLabel id={headingId} render={<h2 />}>
                {collection.title}
              </ItemGroupLabel>
              <ItemGroup variant="inset">
                {collection.projects.map(project => (
                  <Item
                    key={project.id}
                    render={
                      <a href={project.href}>
                        <ItemMedia aspect="square" variant="image">
                          {project.thumbnail}
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle>{project.title}</ItemTitle>
                          <ItemDescription>{project.description}</ItemDescription>
                        </ItemContent>
                        <ItemActions>
                          <ChevronRight aria-hidden />
                        </ItemActions>
                      </a>
                    }
                    size="sm"
                  />
                ))}
              </ItemGroup>
            </section>
          )
        })}
      </div>
    )
  }

  return (
    <Page className="pt-0">
      {/* One measure for the title and the lists, so their edges line up on a wide screen. */}
      <Container gap={0} maxWidth="default" padding="none">
        <PageTitle
          display="large"
          meta={
            status === 'ready' && collections.length > 0
              ? `${collections.length} collections · ${projectCount} projects`
              : undefined
          }
          title={title}
        />
        <div className="@container px-(--a63-page-gutter)">{body}</div>
      </Container>
    </Page>
  )
}
