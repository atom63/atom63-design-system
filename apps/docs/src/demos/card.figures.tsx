import {
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardCursorLabel,
  CardDescription,
  CardFooter,
  CardHeader,
  CardLabel,
  cardLinkClassName,
  CardMedia,
  CardMediaOverlay,
  CardMediaOverlayBottom,
  CardMediaOverlayIconButton,
  CardMediaOverlayImage,
  CardMediaOverlayScrim,
  CardMediaOverlayTopEnd,
  type CardProps,
  CardTags,
  CardTitle,
} from '@atom63/ui-react'
import { ArrowUpRight, Bookmark, Ellipsis } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Peaks() {
  return (
    <svg
      aria-hidden
      className="size-full"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 360 200"
    >
      <rect className="fill-category-indigo-subtle" height="200" width="360" />
      <circle className="fill-category-amber" cx="262" cy="62" r="24" />
      <g className="fill-category-indigo">
        <path d="M0 126 70 70l40 30 82-76 62 70 34-22 72 58v94H0z" opacity="0.25" />
        <path d="M0 160 84 98l52 40 58-34 74 48 92-40v88H0z" opacity="0.45" />
        <path d="M0 188c70-34 122-34 190-14s118 8 170-16v42H0z" opacity="0.8" />
      </g>
    </svg>
  )
}

function Trip({ children, ...props }: CardProps) {
  return (
    <Card className="w-full max-w-60" {...props}>
      <CardContent>
        <CardTitle>Dolomites</CardTitle>
        <CardDescription>Three days, hut to hut</CardDescription>
      </CardContent>
      {children}
    </Card>
  )
}

/** Two cards, so the one that lifts has a neighbour at rest to be seen against. */
const LINKS = (
  <div className="grid w-full grid-cols-2 gap-item">
    <Card render={<a aria-label="Dolomites, three days" href="#dolomites" />} variant="interactive">
      <CardContent>
        <CardTitle>Dolomites</CardTitle>
        <CardDescription>Three days</CardDescription>
      </CardContent>
    </Card>
    <Card
      data-figure-target=""
      render={<a aria-label="Lofoten, five days" href="#lofoten" />}
      variant="interactive"
    >
      <CardContent>
        <CardTitle>Lofoten</CardTitle>
        <CardDescription>Five days</CardDescription>
      </CardContent>
    </Card>
  </div>
)

export const figures: ComponentFigures = {
  // One card can't hold every part: a card with its own actions, one over media, one that is a link.
  anatomy: (
    <div className="grid w-full max-w-72 grid-cols-1 gap-section">
      <Card>
        <CardHeader>
          <CardLabel tone="muted">Hiking</CardLabel>
          <CardAction>
            <Button aria-label="More" size="icon-xs" tone="muted" variant="ghost">
              <Ellipsis aria-hidden />
            </Button>
          </CardAction>
        </CardHeader>
        <CardMedia aspectRatio="16/9">
          <Peaks />
        </CardMedia>
        <CardContent>
          <CardTitle>Three days in the Dolomites</CardTitle>
          <CardDescription>Hut to hut from Ortisei.</CardDescription>
          <CardTags>
            <Badge size="sm" variant="secondary">
              Moderate
            </Badge>
          </CardTags>
        </CardContent>
        <CardFooter>
          <CardLabel>From €420</CardLabel>
        </CardFooter>
      </Card>
      <Card variant="overlay">
        <CardMediaOverlay aspectRatio="16/9">
          <CardMediaOverlayImage>
            <Peaks />
          </CardMediaOverlayImage>
          <CardMediaOverlayScrim />
          <CardMediaOverlayTopEnd>
            <CardMediaOverlayIconButton aria-label="Save">
              <Bookmark aria-hidden />
            </CardMediaOverlayIconButton>
          </CardMediaOverlayTopEnd>
          <CardMediaOverlayBottom>
            <CardTitle className="text-(color:--a63-on-media-foreground)">Seceda ridge</CardTitle>
          </CardMediaOverlayBottom>
        </CardMediaOverlay>
      </Card>
      <a className={cardLinkClassName} href="#huts">
        <Card className="[--a63-card-cursor-x:80%]" data-cursor-active="" variant="interactive">
          <CardContent>
            <CardTitle>Where to sleep</CardTitle>
            <CardDescription>12 huts on the route</CardDescription>
          </CardContent>
          <CardCursorLabel>
            Open
            <ArrowUpRight aria-hidden />
          </CardCursorLabel>
        </Card>
      </a>
    </div>
  ),
  base: LINKS,
  parts: {
    'cursor-label-glyph': '.a63-Card-cursor-label svg',
    'media-overlay': '.a63-Card-media-overlay',
    'media-overlay-icon-button': '.a63-Card-media-overlay-icon-button',
    // The older name of the top-end corner, deprecated.
    'media-overlay-top-right': null,
    // The ghost card's ::before, which only shows under the pointer.
    wash: null,
  },
  stateLayout: 'pair',
  states: {
    'cursor-active': (
      <Trip
        className="w-full max-w-60 [--a63-card-cursor-x:80%]"
        data-cursor-active=""
        variant="interactive"
      >
        <CardCursorLabel>
          Open
          <ArrowUpRight aria-hidden />
        </CardCursorLabel>
      </Trip>
    ),
    'in-popover': (
      <div
        className="w-full max-w-60 rounded-lg border border-border bg-popover p-item"
        data-slot="popover-content"
      >
        <Trip variant="filled" />
      </div>
    ),
    interactive: LINKS,
    nested: (
      <div className="w-full max-w-60 rounded-2xl bg-muted p-item">
        <Trip nested />
      </div>
    ),
    rest: <Trip />,
  },
}
