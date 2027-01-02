'use client'

import {
  type MediaTileCaption,
  type MediaTileCaptionLine,
  type MediaTileIndicator,
  type MediaTileSize,
  type MediaTileTone,
  type MediaTileVariant,
  mediaTileContract,
} from '@atom63/ui-foundation'
import { Toggle as TogglePrimitive } from '@base-ui/react/toggle'
import { Check } from 'lucide-react'
import type * as React from 'react'

import { cn } from '../../lib/cn'

export type MediaTileProps = Omit<React.ComponentProps<'div'>, 'children' | 'onChange'> & {
  /** The picture: an `<img>`, a canvas, a swatch, any visual. Give an image its own `alt`. */
  media: React.ReactNode
  /**
   * `default` is a tile: a muted fill around the picture and its caption. `plain` is the picture with
   * its caption under it and nothing around them, for a page of pictures such as a gallery.
   */
  variant?: MediaTileVariant
  /** The tile's name, under the picture. It names the button. */
  label: React.ReactNode
  /**
   * `hidden` drops the label and description from view, leaving the picture alone,
   * edge to edge, for a dense grid such as a contact sheet or a photo picker. They
   * still name the button. Pair it with `indicator="check"` when tiles are picked,
   * and use `corner` rather than `actions`, which would land on the picture.
   * Default `visible`.
   */
  caption?: MediaTileCaption
  /** A second line under the label, such as a seed or a size. */
  description?: React.ReactNode
  /**
   * How many lines the label may take before it ends in an ellipsis, 1 to 3. Default `1`. Give it
   * two where titles are long and tiles narrow, as in two columns on a phone.
   */
  labelLines?: MediaTileCaptionLine
  /** How many lines the description may take before it ends in an ellipsis, 1 to 3. Default `1`. */
  descriptionLines?: MediaTileCaptionLine
  /** Small actions beside the caption, outside the button: view, save, more. */
  actions?: React.ReactNode
  /**
   * Content over the picture's top-end corner, outside the button: a duration,
   * a badge or a small on-media action. Use `<Badge variant="overlay">`, which is
   * dark in both modes, or draw it with the `--a63-on-media-*` tokens.
   */
  corner?: React.ReactNode
  /**
   * `check` draws an on-media check over the picture's top-start corner, filled
   * when the tile is pressed: for picking several pictures from a grid. Default `none`.
   */
  indicator?: MediaTileIndicator
  /** Replaces the check's icon. Default: lucide `Check`. */
  checkIcon?: React.ReactNode
  /**
   * The colour of the pressed edge and the check. `neutral` by default; `accent`
   * only when the selection is one of the view's one or two accent cues.
   */
  tone?: MediaTileTone
  /** Dims the picture, for a tile set aside (rejected, hidden) that stays pressable. */
  muted?: boolean
  /**
   * Makes the tile an action instead of a choice: the picture and caption become
   * a plain button that calls this, with no pressed state. Use it for a tile that
   * opens, applies or inserts something. Leave out `pressed`, `defaultPressed`,
   * `onPressedChange` and `indicator` with it.
   */
  onActivate?: (event: React.MouseEvent<HTMLButtonElement>) => void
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
 * `variant="plain"` drops the fill and its padding, and draws the edge on the picture.
 * `indicator="check"` adds an on-media check for multi-select grids,
 * `caption="hidden"` leaves the picture alone with its label still the name, and
 * `muted` dims a tile that was set aside without disabling it. With
 * `onActivate` the tile is a plain action button instead of a toggle.
 */
export function MediaTile({
  media,
  label,
  description,
  labelLines = mediaTileContract.defaultCaptionLine,
  descriptionLines = mediaTileContract.defaultCaptionLine,
  actions,
  onActivate,
  pressed,
  defaultPressed,
  onPressedChange,
  corner,
  caption = mediaTileContract.defaultCaption,
  indicator = mediaTileContract.defaultIndicator,
  checkIcon,
  tone = mediaTileContract.defaultTone,
  variant = mediaTileContract.defaultVariant,
  muted = false,
  aspectRatio = 1,
  size = mediaTileContract.defaultSize,
  disabled = false,
  className,
  style,
  ...props
}: MediaTileProps): React.ReactElement {
  const content = (
    <>
      <span className="a63-MediaTile-media" data-slot="media-tile-media">
        {media}
        {indicator === 'check' ? (
          <span aria-hidden className="a63-MediaTile-check" data-slot="media-tile-check">
            {checkIcon ?? <Check absoluteStrokeWidth strokeWidth={2.5} />}
          </span>
        ) : null}
      </span>
      <span className="a63-MediaTile-caption" data-slot="media-tile-caption">
        <span
          className="a63-MediaTile-label"
          data-line-clamp={labelLines > 1 ? labelLines : undefined}
          data-slot="media-tile-label"
        >
          {label}
        </span>
        {description ? (
          <span
            className="a63-MediaTile-description"
            data-line-clamp={descriptionLines > 1 ? descriptionLines : undefined}
            data-slot="media-tile-description"
          >
            {description}
          </span>
        ) : null}
      </span>
    </>
  )
  return (
    <div
      className={cn('a63-MediaTile', className)}
      data-caption={caption === 'visible' ? undefined : caption}
      data-disabled={disabled || undefined}
      data-muted={muted || undefined}
      data-size={size}
      data-tone={tone === 'neutral' ? undefined : tone}
      data-variant={variant === 'default' ? undefined : variant}
      data-slot="media-tile"
      style={{ '--media-tile-aspect': String(aspectRatio), ...style } as React.CSSProperties}
      {...props}
    >
      {onActivate ? (
        <button
          className="a63-MediaTile-button"
          data-slot="media-tile-button"
          disabled={disabled}
          onClick={onActivate}
          type="button"
        >
          {content}
        </button>
      ) : (
        <TogglePrimitive
          className="a63-MediaTile-button"
          data-slot="media-tile-button"
          defaultPressed={defaultPressed}
          disabled={disabled}
          onPressedChange={onPressedChange ? next => onPressedChange(next) : undefined}
          pressed={pressed}
        >
          {content}
        </TogglePrimitive>
      )}
      {corner ? (
        <span className="a63-MediaTile-corner" data-slot="media-tile-corner">
          {corner}
        </span>
      ) : null}
      {actions ? (
        <span className="a63-MediaTile-actions" data-slot="media-tile-actions">
          {actions}
        </span>
      ) : null}
    </div>
  )
}
