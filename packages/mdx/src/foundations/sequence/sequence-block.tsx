import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import { MdxFrame, MdxFramePanel } from '../frame/framed-block'

export type SequenceBlockProps = {
  children: ReactNode
  className?: string
}

export function SequenceBlock({ children, className }: SequenceBlockProps) {
  return (
    <MdxFrame border="off" className={className}>
      <MdxFramePanel surface="none">
        <ol className="mdx-sequence">{children}</ol>
      </MdxFramePanel>
    </MdxFrame>
  )
}

export type SequenceBodyProps = {
  children: ReactNode
  className?: string
  title: ReactNode
}

export function SequenceBody({ children, className, title }: SequenceBodyProps) {
  return (
    <div className={clsx('mdx-sequence-body', className)}>
      <h3 className="mdx-sequence-title" data-slot="mdx-sequence-title">
        {title}
      </h3>
      <div className="mdx-sequence-text" data-slot="mdx-sequence-text">
        {children}
      </div>
    </div>
  )
}

export type SequenceMarkerProps = {
  children: ReactNode
}

/** The column that centres an item's marker over the spine down to the next item. */
export function SequenceMarker({ children }: SequenceMarkerProps) {
  return (
    <div className="mdx-sequence-marker">
      {children}
      <span aria-hidden className="mdx-sequence-spine" data-slot="mdx-sequence-spine" />
    </div>
  )
}
