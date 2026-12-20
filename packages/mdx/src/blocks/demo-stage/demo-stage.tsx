import { clsx } from 'clsx'
import { forwardRef } from 'react'
import type { ReactNode } from 'react'
import { MdxFrame, MdxFrameHeader, MdxFramePanel } from '../../foundations/frame/framed-block'

export type DemoStageProps = {
  children: ReactNode
  className?: string
  headerEnd?: ReactNode
  headerStart?: ReactNode
  panelClassName?: string
}

export const DemoStage = forwardRef<HTMLElement, DemoStageProps>(function DemoStage(
  { children, className, headerEnd, headerStart, panelClassName },
  ref
) {
  const hasHeader = Boolean(headerStart || headerEnd)

  return (
    <MdxFrame
      className={clsx('demo-stage @container', className)}
      data-slot="mdx-demo-stage"
      frameClassName="mdx-demo-stage-frame"
      ref={ref}
      spacing="media"
      width="wide"
    >
      {hasHeader ? (
        <MdxFrameHeader className="mdx-demo-stage-header flex-row items-center justify-between">
          <div className="min-w-0">{headerStart}</div>
          {headerEnd ? (
            <div className="mdx-demo-stage-header-end flex shrink-0 items-center">{headerEnd}</div>
          ) : null}
        </MdxFrameHeader>
      ) : null}
      <MdxFramePanel
        className={clsx(
          'mdx-demo-stage not-prose flex aspect-[4/3] items-center justify-center overflow-hidden @xl:aspect-video',
          panelClassName
        )}
      >
        {children}
      </MdxFramePanel>
    </MdxFrame>
  )
})
