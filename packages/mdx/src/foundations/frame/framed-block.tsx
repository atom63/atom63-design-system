import { Frame, FrameFooter, FrameHeader, FramePanel } from '@atom63/ui-react'
import { clsx } from 'clsx'
import { createElement, forwardRef } from 'react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { mdxStyles } from '../../mdx-styles'

const spacingClasses = {
  block: mdxStyles.spacing.block,
  component: mdxStyles.spacing.component,
  media: mdxStyles.spacing.media,
} as const

export type MdxFrameSpacing = keyof typeof spacingClasses
export type MdxFrameRootElement = 'aside' | 'div' | 'figure'
export type MdxFrameWidth = 'column' | 'wide' | 'bleed'
export type MdxFrameItemTone = 'neutral' | 'negative' | 'positive' | 'warning'

const itemToneClasses: Record<MdxFrameItemTone, string> = {
  neutral: 'mdx-frame-item-neutral',
  negative: 'mdx-frame-item-negative',
  positive: 'mdx-frame-item-positive',
  warning: 'mdx-frame-item-warning',
}

export type MdxFrameHeadingProps = {
  className?: string
  description?: ReactNode
  descriptionClassName?: string
  title?: ReactNode
  titleClassName?: string
}

export function MdxFrameHeading({
  className,
  description,
  descriptionClassName,
  title,
  titleClassName,
}: MdxFrameHeadingProps) {
  if (!title && !description) {
    return null
  }

  return (
    <MdxFrameHeader className={className}>
      {title ? (
        <MdxFrameTitle className={titleClassName} data-slot="title">
          {title}
        </MdxFrameTitle>
      ) : null}
      {description ? (
        <MdxFrameDescription className={descriptionClassName} data-slot="description">
          {description}
        </MdxFrameDescription>
      ) : null}
    </MdxFrameHeader>
  )
}

export type MdxFrameChromeProps = ComponentPropsWithoutRef<typeof Frame>

export function MdxFrameChrome({ border, children, className, ...props }: MdxFrameChromeProps) {
  return (
    <Frame border={border} className={clsx('mdx-frame', className)} {...props}>
      {children}
    </Frame>
  )
}

export type MdxFrameProps = Omit<ComponentPropsWithoutRef<'figure'>, 'children'> & {
  as?: MdxFrameRootElement
  border?: MdxFrameChromeProps['border']
  children: ReactNode
  frameClassName?: string
  spacing?: MdxFrameSpacing
  width?: MdxFrameWidth
}

export const MdxFrame = forwardRef<HTMLElement, MdxFrameProps>(function MdxFrame(
  {
    as: Root = 'figure',
    border,
    children,
    className,
    frameClassName,
    spacing = 'block',
    width = 'wide',
    ...props
  },
  ref
) {
  return createElement(
    Root,
    {
      className: clsx('not-mdx mdx-block', spacingClasses[spacing], className),
      'data-mdx-width': width,
      ref,
      ...props,
    },
    <MdxFrameChrome border={border} className={frameClassName}>
      {children}
    </MdxFrameChrome>
  )
})

export type MdxFrameSurfaceProps = ComponentPropsWithoutRef<typeof FramePanel> & {
  spacing?: MdxFrameSpacing
  width?: MdxFrameWidth
}

export function MdxFrameSurface({
  border,
  children,
  className,
  spacing = 'block',
  width = 'column',
  ...props
}: MdxFrameSurfaceProps) {
  return (
    <FramePanel
      border={border}
      className={clsx('mdx-frame-panel not-mdx mdx-block', spacingClasses[spacing], className)}
      data-mdx-width={width}
      {...props}
    >
      {children}
    </FramePanel>
  )
}

export type FramedBlockHeaderProps = MdxFrameHeadingProps
export const FramedBlockHeader = MdxFrameHeading

export type FramedBlockSpacing = MdxFrameSpacing
export type FramedBlockProps = MdxFrameProps
export const FramedBlock = MdxFrame

export type TechnicalFrameProps = {
  border?: MdxFrameChromeProps['border']
  children: ReactNode
  className?: string
  dataNumbered?: boolean
  /** The data-slot of the block built on the frame, such as `mdx-code-block`. */
  'data-slot'?: string
  /** The variant of the block built on the frame, for its recipe. */
  'data-variant'?: string
  headerClassName?: string
  headerEnd?: ReactNode
  headerStart: ReactNode
  panelClassName?: string
  width?: MdxFrameWidth
}

export function TechnicalFrame({
  border,
  children,
  className,
  dataNumbered,
  'data-slot': dataSlot,
  'data-variant': dataVariant,
  headerClassName,
  headerEnd,
  headerStart,
  panelClassName,
  width,
}: TechnicalFrameProps) {
  return (
    <MdxFrameChrome
      border={border}
      className={clsx('mdx-technical-frame', className)}
      data-mdx-width={width}
      data-numbered={dataNumbered || undefined}
      data-variant={dataVariant}
      {...(dataSlot ? { 'data-slot': dataSlot } : {})}
    >
      <FrameHeader
        className={clsx(
          'mdx-technical-frame-header flex-row items-center justify-between',
          headerClassName
        )}
      >
        {headerStart}
        {headerEnd}
      </FrameHeader>
      <MdxFramePanel className={panelClassName}>{children}</MdxFramePanel>
    </MdxFrameChrome>
  )
}

export type MdxFrameHeaderProps = ComponentPropsWithoutRef<typeof FrameHeader>

export function MdxFrameHeader({ className, ...props }: MdxFrameHeaderProps) {
  return <FrameHeader className={clsx('mdx-frame-header', className)} {...props} />
}

export type MdxFrameTitleProps = ComponentPropsWithoutRef<'div'>

export function MdxFrameTitle({ className, ...props }: MdxFrameTitleProps) {
  return (
    <div className={clsx('a63-Frame-title', className)} data-slot="frame-panel-title" {...props} />
  )
}

export type MdxFrameDescriptionProps = ComponentPropsWithoutRef<'div'>

export function MdxFrameDescription({ className, ...props }: MdxFrameDescriptionProps) {
  return (
    <div
      className={clsx('a63-Frame-description', className)}
      data-slot="frame-panel-description"
      {...props}
    />
  )
}

export type MdxFramePanelProps = ComponentPropsWithoutRef<typeof FramePanel>

export function MdxFramePanel({ border, className, ...props }: MdxFramePanelProps) {
  return <FramePanel border={border} className={clsx('mdx-frame-panel', className)} {...props} />
}

export type MdxFrameItemPanelProps = Omit<MdxFramePanelProps, 'title'> & {
  bodyClassName?: string
  eyebrow?: ReactNode
  title: ReactNode
  tone?: MdxFrameItemTone
}

export function MdxFrameItemPanel({
  bodyClassName,
  children,
  className,
  eyebrow,
  title,
  tone = 'neutral',
  ...props
}: MdxFrameItemPanelProps) {
  return (
    <MdxFramePanel
      className={clsx(
        'mdx-frame-item min-w-0 overflow-hidden transition-colors',
        itemToneClasses[tone],
        className
      )}
      {...props}
    >
      <div className="mdx-frame-item-inner">
        <div
          className="mdx-frame-item-heading flex min-w-0 items-start"
          data-slot="mdx-frame-item-heading"
        >
          <span aria-hidden className="mdx-frame-item-marker shrink-0" />
          <div className="min-w-0">
            {eyebrow ? <p className="mdx-frame-item-eyebrow">{eyebrow}</p> : null}
            <h3 className="mdx-frame-item-title text-wrap" data-slot="mdx-frame-item-title">
              {title}
            </h3>
          </div>
        </div>
        <div
          className={clsx(
            'mdx-frame-item-body text-pretty [&_pre:not(.code-block-pre):not(.shiki)]:overflow-x-auto [&_ul]:list-disc',
            bodyClassName
          )}
          data-slot="mdx-frame-item-body"
        >
          {children}
        </div>
      </div>
    </MdxFramePanel>
  )
}

export type MdxFrameFooterProps = ComponentPropsWithoutRef<typeof FrameFooter>

export function MdxFrameFooter({ className, ...props }: MdxFrameFooterProps) {
  return <FrameFooter className={clsx('mdx-frame-footer', className)} {...props} />
}
