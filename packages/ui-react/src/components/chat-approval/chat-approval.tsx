'use client'

import type { ChatApprovalSize, ChatApprovalStatus } from '@atom63/ui-foundation'
import { Ban, CircleCheck, ShieldQuestion } from 'lucide-react'
import * as React from 'react'

import { useChatSize } from '../../lib/chat-size'
import { cn } from '../../lib/cn'
import { Button } from '../button'

export type ChatApprovalProps = Omit<React.ComponentProps<'div'>, 'title'> & {
  /** Allow's label. Defaults to "Allow". */
  allowLabel?: string
  /** What the action will change: the files, the recipient, the amount. */
  children?: React.ReactNode
  /** Deny's label. Defaults to "Deny". */
  denyLabel?: string
  /** Replaces the icon before the title. */
  icon?: React.ReactNode
  /** Called when the person allows the action. Record the answer and pass `status="allowed"`. */
  onAllow?: () => void
  /** Called when the person denies the action. Record the answer and pass `status="denied"`. */
  onDeny?: () => void
  /** The answer's words. Defaults to "Allowed" or "Denied". */
  resultLabel?: React.ReactNode
  /** `sm` is one type step down, for a side panel. Defaults to the ChatMessageList's size around it, else `md`. */
  size?: ChatApprovalSize
  /** Where the request is. Defaults to requested. */
  status?: ChatApprovalStatus
  /** What the assistant wants to do, as a question: "Delete 3 drafts?". */
  title: React.ReactNode
}

const RESULT_LABELS: Record<Exclude<ChatApprovalStatus, 'requested'>, string> = {
  allowed: 'Allowed',
  denied: 'Denied',
}

/*
 * One action an assistant wants to take, waiting for the person's say: a tool
 * call in `approval-requested`. It draws the question and two buttons and
 * changes nothing itself; the host records the answer and passes the new
 * status back, and the answer stays in the transcript where the buttons were.
 * Deny is a quiet ghost button and Allow the neutral solid one: the request is
 * neither the view's main action nor a danger, so neither takes the accent or
 * the danger colour. One per pending approval; a reply that asks for several
 * renders several.
 */
export function ChatApproval({
  allowLabel = 'Allow',
  children,
  className,
  denyLabel = 'Deny',
  icon,
  onAllow,
  onDeny,
  resultLabel,
  size,
  status = 'requested',
  title,
  ...props
}: ChatApprovalProps): React.ReactElement {
  const resolvedSize = useChatSize(size)
  const buttonSize = resolvedSize === 'sm' ? 'xs' : 'sm'
  const titleId = React.useId()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const resultRef = React.useRef<HTMLParagraphElement>(null)
  const actionFocused = React.useRef(false)

  // The buttons unmount when the answer arrives, which drops their focus to the
  // page. If an action held focus, hand it to the result instead.
  React.useLayoutEffect(() => {
    if (status === 'requested' || !actionFocused.current) {
      return
    }
    actionFocused.current = false
    const active = rootRef.current?.ownerDocument.activeElement
    if (!active || active === rootRef.current?.ownerDocument.body) {
      resultRef.current?.focus()
    }
  }, [status])

  return (
    <div
      aria-labelledby={titleId}
      className={cn('a63-ChatApproval', className)}
      data-size={resolvedSize}
      data-slot="chat-approval"
      data-status={status}
      ref={rootRef}
      role="group"
      {...props}
    >
      <div className="a63-ChatApproval-header">
        <span aria-hidden="true" className="a63-ChatApproval-icon" data-slot="chat-approval-icon">
          {icon ?? <ShieldQuestion />}
        </span>
        <p className="a63-ChatApproval-title" data-slot="chat-approval-title" id={titleId}>
          {title}
        </p>
      </div>
      {children ? (
        <div className="a63-ChatApproval-description" data-slot="chat-approval-description">
          {children}
        </div>
      ) : null}
      <div aria-live="polite" className="a63-ChatApproval-footer">
        {status === 'requested' ? (
          <div
            className="a63-ChatApproval-actions"
            data-slot="chat-approval-actions"
            onBlur={event => {
              // A blur with no next target is the button unmounting (or the
              // window losing focus): keep the flag so the effect can act.
              if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
                actionFocused.current = false
              }
            }}
            onFocus={() => {
              actionFocused.current = true
            }}
          >
            <Button onClick={onDeny} size={buttonSize} tone="muted" type="button" variant="ghost">
              {denyLabel}
            </Button>
            <Button onClick={onAllow} size={buttonSize} type="button" variant="default">
              {allowLabel}
            </Button>
          </div>
        ) : (
          <p
            className="a63-ChatApproval-result"
            data-slot="chat-approval-result"
            ref={resultRef}
            tabIndex={-1}
          >
            <span aria-hidden="true" className="a63-ChatApproval-result-icon">
              {status === 'allowed' ? <CircleCheck /> : <Ban />}
            </span>
            {resultLabel ?? RESULT_LABELS[status]}
          </p>
        )}
      </div>
    </div>
  )
}
