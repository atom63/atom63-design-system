import { Badge, Button, MediaTile, type MediaTileProps } from '@atom63/ui-react'
import { Ellipsis } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Landscape() {
  return (
    <svg aria-hidden preserveAspectRatio="xMidYMid slice" viewBox="0 0 120 120">
      <rect className="fill-category-sky-subtle" height="120" width="120" />
      <circle className="fill-category-yellow" cx="80" cy="40" r="16" />
      <path
        className="fill-category-green"
        d="M0 72 C28 48 52 56 74 74 S108 84 120 68 V120 H0Z"
        opacity="0.6"
      />
      <path className="fill-category-green" d="M0 98 C34 76 62 86 84 96 S112 96 120 88 V120 H0Z" />
    </svg>
  )
}

function Tile(props: Partial<MediaTileProps>) {
  return (
    <MediaTile
      className="w-full max-w-40"
      indicator="check"
      label="Noon"
      media={<Landscape />}
      {...props}
    />
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <Tile
      actions={
        <Button aria-label="More for Noon" size="icon-xs" tone="muted" variant="ghost">
          <Ellipsis />
        </Button>
      }
      className="w-full max-w-56"
      corner={
        <Badge size="sm" variant="overlay">
          0:14
        </Badge>
      }
      defaultPressed
      description="Seed 14"
    />
  ),
  base: <Tile />,
  // Drawn only on a plain tile or one with its caption hidden, so not on this tile.
  parts: { overlay: null },
  states: {
    disabled: <Tile disabled />,
    muted: <Tile muted />,
    pressed: <Tile defaultPressed />,
  },
}
