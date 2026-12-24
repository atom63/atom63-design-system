import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import type { CalloutType } from '../../mdx-styles'
import {
  MdxFrame,
  MdxFrameDescription,
  MdxFrameHeader,
  MdxFramePanel,
  MdxFrameTitle,
} from '../frame/framed-block'

type CalloutNoticeProps = {
  actions?: ReactNode
  body?: ReactNode
  children?: ReactNode
  className?: string
  icon?: ReactNode
  mode: 'callout'
  title?: ReactNode
  tone?: CalloutType
}

type InsightNoticeProps = {
  body: ReactNode
  className?: string
  label?: ReactNode
  mode: 'insight'
  title?: ReactNode
}

export type NoticeBlockProps = CalloutNoticeProps | InsightNoticeProps

export function NoticeBlock(props: NoticeBlockProps) {
  if (props.mode === 'insight') {
    const { body, className, label = 'Key idea', title } = props
    return (
      <MdxFrame
        as="aside"
        border="off"
        className={clsx('mdx-key-idea', className)}
        frameClassName="mdx-key-idea-frame"
      >
        <MdxFrameHeader>
          <MdxFrameDescription className="mdx-key-idea-label">{label}</MdxFrameDescription>
          {title ? <MdxFrameTitle className="mdx-key-idea-title">{title}</MdxFrameTitle> : null}
        </MdxFrameHeader>
        <MdxFramePanel className="mdx-key-idea-panel" surface="none">
          <div className="mdx-key-idea-body" data-slot="mdx-key-idea-body">
            {body}
          </div>
        </MdxFramePanel>
      </MdxFrame>
    )
  }

  const { actions, body, children, className, icon, title, tone = 'info' } = props
  const hasStructure =
    icon !== undefined || title !== undefined || body !== undefined || actions !== undefined

  return (
    <div className={clsx('callout not-mdx', className)} data-tone={tone}>
      {hasStructure ? (
        <div className="mdx-callout-row">
          {icon !== undefined ? (
            <div className="mdx-callout-icon" data-slot="icon">
              {icon}
            </div>
          ) : null}
          <div className="mdx-callout-content">
            {title !== undefined ? (
              <div className="mdx-callout-title" data-slot="title">
                {title}
              </div>
            ) : null}
            {body !== undefined ? (
              <div className="mdx-callout-body" data-slot="body">
                {body}
              </div>
            ) : null}
            {actions !== undefined ? (
              <div className="mdx-callout-actions" data-slot="actions">
                {actions}
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        children
      )}
    </div>
  )
}
