'use client'

import { type MediaTileSize, mediaTileContract } from '@atom63/ui-foundation'
import { Toggle as TogglePrimitive } from '@base-ui/react/toggle'
import type * as React from 'react'

import { cn } from '../../lib/cn'

export type MediaTileProps = Omit<React.ComponentProps<'div'>, 'children' | 'onChange'> & {
  /** The picture: an `<img>`, a canvas, a swatch, any visual. Give an image its own `alt`. */
  media: React.ReactNode
  /** The tile's name, under the picture. It names the button. */
  label: React.ReactNode
  /** A second line under the label, such as a seed or a size. */
  description?: React.ReactNode
  /** Small actions beside the caption, outside the button: view, save, more. */
  actions?: React.ReactNode
  /** Whether this is the chosen tile. Uncontrolled when left out. */
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  /** Width to height of the picture area, as a CSS aspect-ratio (`1`, `3 / 4`). Default `1`. */
  aspectRatio?: number | string
  size?: MediaTileSize
  disabled?: boolean
}

/*
 * A pressable picture with a caption, for choices people make by looking:
 * presets, variations, posters in a contact sheet, palettes. The picture and
 * caption are one toggle button (aria-pressed); actions sit beside the caption
 * outside it, so each stays its own control. The tile has a muted fill and no
 * border; the chosen one gets a single neutral edge, not an accent.
 */
export function MediaTile({
  media,
  label,
  description,
  actions,
  pressed,
  defaultPressed,
  onPressedChange,
  aspectRatio = 1,
  size = mediaTileContract.defaultSize,
  disabled = false,
  className,
  style,
  ...props
}: MediaTileProps): React.ReactElement {
  return (
    <div
      className={cn('a63-MediaTile', className)}
      data-disabled={disabled || undefined}
      data-size={size}
      data-slot="media-tile"
      style={{ '--media-tile-aspect': String(aspectRatio), ...style } as React.CSSProperties}
      {...props}
    >
      <TogglePrimitive
        className="a63-MediaTile-button"
        data-slot="media-tile-button"
        defaultPressed={defaultPressed}
        disabled={disabled}
        onPressedChange={onPressedChange ? next => onPressedChange(next) : undefined}
        pressed={pressed}
      >
        <span className="a63-MediaTile-media" data-slot="media-tile-media">
          {media}
        </span>
        <span className="a63-MediaTile-caption" data-slot="media-tile-caption">
          <span className="a63-MediaTile-label" data-slot="media-tile-label">
            {label}
          </span>
          {description ? (
            <span className="a63-MediaTile-description" data-slot="media-tile-description">
              {description}
            </span>
          ) : null}
        </span>
      </TogglePrimitive>
      {actions ? (
        <span className="a63-MediaTile-actions" data-slot="media-tile-actions">
          {actions}
        </span>
      ) : null}
    </div>
  )
}
