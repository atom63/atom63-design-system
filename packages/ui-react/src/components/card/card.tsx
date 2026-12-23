'use client'

import type {
  CardContentPadding,
  CardFooterVariant,
  CardLabelTone,
  CardLineClamp,
  CardPadding,
  CardTitleSize,
  CardVariant,
} from '@atom63/ui-foundation'
import { cardContract } from '@atom63/ui-foundation'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type * as React from 'react'

import { cn } from '../../lib/cn'
import { groundOf } from '../../lib/ground'
import { Button, type ButtonProps } from '../button'

/** A content/footer padding: a single preset, or `{ base, sm }` where `sm`
 * applies once the Card's own width crosses the container-query threshold
 * (see the `@container` block in card.css) — responds to the card, not the viewport. */
export type CardResponsivePadding =
  CardContentPadding | { base?: CardContentPadding; sm?: CardContentPadding }

function paddingAttrs(
  padding: CardResponsivePadding,
  fallback: CardContentPadding
): Record<string, string> {
  if (typeof padding === 'object') {
    return {
      'data-padding': padding.base ?? fallback,
      ...(padding.sm ? { 'data-padding-sm': padding.sm } : {}),
    }
  }
  return { 'data-padding': padding }
}

export type CardProps = useRender.ComponentProps<'div'> & {
  variant?: CardVariant
  padding?: CardPadding
  /**
   * The card sits in a rounded panel you draw yourself: a tighter corner, so it is
   * never rounder than the panel. Inside a Dialog, Sheet, Drawer, Popover or
   * FramePanel the card does this on its own.
   * @default false
   */
  nested?: boolean
}

/* The variants that do not paint the panel surface. */
const CARD_SURFACE: Partial<Record<CardVariant, 'muted' | 'none'>> = {
  filled: 'muted',
  ghost: 'none',
}

export function Card({
  className,
  render,
  variant = cardContract.defaultVariant,
  padding,
  nested = false,
  ...props
}: CardProps): React.ReactElement {
  const resolvedPadding = padding ?? (variant === 'overlay' ? 'none' : 'md')
  const defaultProps = {
    className: cn('a63-Card', className),
    'data-slot': 'card',
    'data-a63-ground': groundOf(CARD_SURFACE[variant] ?? 'card'),
    'data-variant': variant,
    'data-padding': resolvedPadding,
    'data-nested': nested || undefined,
  }
  return useRender({ defaultTagName: 'div', props: mergeProps<'div'>(defaultProps, props), render })
}

export type CardHeaderProps = useRender.ComponentProps<'div'> & { padding?: CardPadding }

/**
 * A single row above the content for a `CardLabel` and a `CardAction`, spread
 * to either end. Unlike shadcn's CardHeader it is not where the title goes:
 * put `CardTitle` and `CardDescription` in `CardContent`.
 */
export function CardHeader({
  className,
  render,
  padding = 'md',
  ...props
}: CardHeaderProps): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Card-header', className),
    'data-slot': 'card-header',
    'data-padding': padding,
  }
  return useRender({ defaultTagName: 'div', props: mergeProps<'div'>(defaultProps, props), render })
}

export type CardLabelProps = useRender.ComponentProps<'span'> & {
  /** `muted` rests the label in the secondary text color, for a kicker or meta line. @default 'neutral' */
  tone?: CardLabelTone
}

export function CardLabel({
  className,
  render,
  tone = cardContract.defaultLabelTone,
  ...props
}: CardLabelProps): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Card-label', className),
    'data-slot': 'card-label',
    'data-tone': tone,
  }
  return useRender({
    defaultTagName: 'span',
    props: mergeProps<'span'>(defaultProps, props),
    render,
  })
}

export type CardMediaProps = useRender.ComponentProps<'div'> & {
  aspectRatio?: string
  /** Subtle zoom of the media on card hover (default true). */
  hoverScale?: boolean
}

export function CardMedia({
  className,
  render,
  aspectRatio,
  hoverScale = true,
  style,
  ...props
}: CardMediaProps): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Card-media', className),
    'data-slot': 'card-media',
    ...(hoverScale ? { 'data-hover-scale': '' } : {}),
    style: aspectRatio ? { aspectRatio, ...style } : style,
  }
  return useRender({ defaultTagName: 'div', props: mergeProps<'div'>(defaultProps, props), render })
}

export type CardMediaOverlayProps = useRender.ComponentProps<'div'> & { aspectRatio?: string }

export function CardMediaOverlay({
  className,
  render,
  aspectRatio,
  style,
  ...props
}: CardMediaOverlayProps): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Card-media-overlay', className),
    'data-slot': 'card-media-overlay',
    ...(aspectRatio ? { 'data-aspect': '' } : {}),
    style: aspectRatio ? { aspectRatio, ...style } : style,
  }
  return useRender({ defaultTagName: 'div', props: mergeProps<'div'>(defaultProps, props), render })
}

export function CardMediaOverlayImage({
  className,
  render,
  ...props
}: useRender.ComponentProps<'div'>): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Card-media-overlay-image', className),
    'data-slot': 'card-media-overlay-image',
  }
  return useRender({ defaultTagName: 'div', props: mergeProps<'div'>(defaultProps, props), render })
}

export function CardMediaOverlayScrim({
  className,
  render,
  ...props
}: useRender.ComponentProps<'div'>): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Card-media-overlay-scrim', className),
    'data-slot': 'card-media-overlay-scrim',
  }
  return useRender({ defaultTagName: 'div', props: mergeProps<'div'>(defaultProps, props), render })
}

/** Pins its content to the top inline-end corner of a `CardMediaOverlay`: top right, or top
 *  left under `dir="rtl"`. */
export function CardMediaOverlayTopEnd({
  className,
  render,
  ...props
}: useRender.ComponentProps<'div'>): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Card-media-overlay-top-end', className),
    'data-slot': 'card-media-overlay-top-end',
  }
  return useRender({ defaultTagName: 'div', props: mergeProps<'div'>(defaultProps, props), render })
}

/** @deprecated Use `CardMediaOverlayTopEnd`: it pins to the inline end, which is the left
 *  under `dir="rtl"`. */
export function CardMediaOverlayTopRight({
  className,
  render,
  ...props
}: useRender.ComponentProps<'div'>): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Card-media-overlay-top-right', className),
    'data-slot': 'card-media-overlay-top-right',
  }
  return useRender({ defaultTagName: 'div', props: mergeProps<'div'>(defaultProps, props), render })
}

export function CardMediaOverlayBottom({
  className,
  render,
  ...props
}: useRender.ComponentProps<'div'>): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Card-media-overlay-bottom', className),
    'data-slot': 'card-media-overlay-bottom',
  }
  return useRender({ defaultTagName: 'div', props: mergeProps<'div'>(defaultProps, props), render })
}

/** A round icon Button drawn for media (`variant="overlay"`, `size="icon-sm"`), such as a
 *  save or share action in a `CardMediaOverlayTopEnd`. It is a real button with Button's
 *  touch target and focus ring: give it an `aria-label`, and do not put it inside a card that
 *  is itself a link. */
export function CardMediaOverlayIconButton({
  className,
  shape = 'round',
  size = 'icon-sm',
  variant = 'overlay',
  ...props
}: ButtonProps): React.ReactElement {
  return (
    <Button
      className={cn('a63-Card-media-overlay-icon-button', className)}
      data-slot="card-media-overlay-icon-button"
      shape={shape}
      size={size}
      variant={variant}
      {...props}
    />
  )
}

export type CardContentProps = useRender.ComponentProps<'div'> & { padding?: CardResponsivePadding }

/** The card's body: `CardTitle`, `CardDescription` and any other content. */
export function CardContent({
  className,
  render,
  padding = 'md',
  ...props
}: CardContentProps): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Card-content', className),
    'data-slot': 'card-content',
    ...paddingAttrs(padding, 'md'),
  }
  return useRender({ defaultTagName: 'div', props: mergeProps<'div'>(defaultProps, props), render })
}

export type CardTitleProps = useRender.ComponentProps<'span'> & {
  lineClamp?: CardLineClamp
  /** `lg` sets the title in the heading face one step up, for a card that is the page's subject, such as a sign-in card. @default 'md' */
  size?: CardTitleSize
}

export function CardTitle({
  className,
  render,
  lineClamp = 2,
  size = cardContract.defaultTitleSize,
  ...props
}: CardTitleProps): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Card-title', className),
    'data-slot': 'card-title',
    'data-size': size,
    ...(lineClamp ? { 'data-line-clamp': String(lineClamp) } : {}),
  }
  return useRender({
    defaultTagName: 'span',
    props: mergeProps<'span'>(defaultProps, props),
    render,
  })
}

export type CardDescriptionProps = useRender.ComponentProps<'span'> & { lineClamp?: CardLineClamp }

export function CardDescription({
  className,
  render,
  lineClamp = 3,
  ...props
}: CardDescriptionProps): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Card-description', className),
    'data-slot': 'card-description',
    ...(lineClamp ? { 'data-line-clamp': String(lineClamp) } : {}),
  }
  return useRender({
    defaultTagName: 'span',
    props: mergeProps<'span'>(defaultProps, props),
    render,
  })
}

export function CardTags({
  className,
  render,
  ...props
}: useRender.ComponentProps<'div'>): React.ReactElement {
  const defaultProps = { className: cn('a63-Card-tags', className), 'data-slot': 'card-tags' }
  return useRender({ defaultTagName: 'div', props: mergeProps<'div'>(defaultProps, props), render })
}

export type CardFooterProps = useRender.ComponentProps<'div'> & {
  padding?: CardResponsivePadding
  /**
   * `default` is a muted band across the card's foot with a hairline above it, for the card's
   * actions. `bare` keeps the footer on the card's own fill, for a meta line or a link.
   * @default 'default'
   */
  variant?: CardFooterVariant
}

export function CardFooter({
  className,
  render,
  padding = 'md',
  variant = cardContract.defaultFooterVariant,
  ...props
}: CardFooterProps): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Card-footer', className),
    'data-slot': 'card-footer',
    'data-variant': variant,
    // The band is muted, so a secondary button on it takes the deeper control well.
    'data-a63-ground': variant === 'bare' ? undefined : 'muted',
    ...paddingAttrs(padding, 'md'),
  }
  return useRender({ defaultTagName: 'div', props: mergeProps<'div'>(defaultProps, props), render })
}

export function CardAction({
  className,
  render,
  ...props
}: useRender.ComponentProps<'div'>): React.ReactElement {
  const defaultProps = { className: cn('a63-Card-action', className), 'data-slot': 'card-action' }
  return useRender({ defaultTagName: 'div', props: mergeProps<'div'>(defaultProps, props), render })
}

/**
 * The pointer-following "cursor label" pill (e.g. "Open link ↗" on link-style
 * cards). Positioned by the `--a63-card-cursor-x/y` custom props the card sets;
 * shown only while the card carries `[data-cursor-active]`. Drive it with the
 * `useCardCursor` hook (motion-free by default; pass `onMove` to wire your own
 * motion lib for spring smoothing — see the hook).
 */
export function CardCursorLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<'div'>): React.ReactElement {
  const defaultProps = {
    className: cn('a63-Card-cursor-label', className),
    'data-slot': 'card-cursor-label',
  }
  return useRender({ defaultTagName: 'div', props: mergeProps<'div'>(defaultProps, props), render })
}

/** Unclipped `<a>` wrapper class — interactive lift/shadow aren't cut off; focus ring included. */
export const cardLinkClassName = 'a63-CardLink'
