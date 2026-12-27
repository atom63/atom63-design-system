'use client'

import {
  type ChatMessageAppearance,
  type ChatMessageRole,
  type ChatMessageSize,
  chatMessageContract,
} from '@atom63/ui-foundation'
import { CircleAlert } from 'lucide-react'
import * as React from 'react'

import { ChatSizeContext, useChatSize } from '../../lib/chat-size'
import { cn } from '../../lib/cn'
import { ChatStatus } from '../chat-status/chat-status'
import { ChatTypingIndicator } from '../chat-typing-indicator/chat-typing-indicator'

export type ChatMessageListProps = React.ComponentProps<'div'> & {
  /**
   * The size of every chat component in the transcript. `sm` is one type step down, for a side
   * panel; keep `md` on phones and for a page. Give the ChatComposer under it the same size.
   */
  size?: ChatMessageSize
}

const ListReadyContext = React.createContext(false)

/** Runs in the second frame from now, when what is on the page has its styles. */
function afterFirstPaint(done: () => void): () => void {
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(done)
  })
  return () => cancelAnimationFrame(frame)
}

/*
 * The transcript of a conversation: a `log` region, so a screen reader reads
 * each new turn as it arrives without moving focus. Give it a name with
 * `aria-label` ("Conversation"). It only stacks the turns; the surface that
 * holds it owns scrolling. A turn that arrives fades and rises in; the turns
 * that were there when the list mounted do not.
 */
export function ChatMessageList({
  className,
  size,
  ...props
}: ChatMessageListProps): React.ReactElement {
  const resolvedSize = useChatSize(size)
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => afterFirstPaint(() => setReady(true)), [])
  return (
    <ChatSizeContext.Provider value={resolvedSize}>
      <ListReadyContext.Provider value={ready}>
        <div
          className={cn('a63-ChatMessageList', className)}
          data-size={resolvedSize}
          data-slot="chat-message-list"
          role="log"
          {...props}
        />
      </ListReadyContext.Provider>
    </ChatSizeContext.Provider>
  )
}

export type ChatMessageProps = React.ComponentProps<'article'> & {
  /** Who wrote the message: the conversation role, such as `message.role` from `@atom63/agent`. */
  from: ChatMessageRole
  /** Buttons under the message, such as copy, retry and feedback. */
  actions?: React.ReactNode
  /**
   * Files sent with the message, as ChatAttachments: drawn above the content, outside the bubble,
   * on the turn's side.
   */
  attachments?: React.ReactNode
  /** Draws the assistant's message as plain text (the default) or in a bubble. The user's message is always a bubble. */
  appearance?: ChatMessageAppearance
  /** An Avatar beside the message. */
  avatar?: React.ReactNode
  /**
   * Marks a reply that failed or stopped, such as a message whose `status` is `error` in
   * `@atom63/agent`, and says why under the content. Put a retry button in `actions`.
   */
  error?: React.ReactNode
  /** Replaces the icon before the error text. */
  errorIcon?: React.ReactNode
  /**
   * The accessible name of the message, so a screen reader says who is
   * speaking. Defaults to "You" for the user and "Assistant" for the assistant.
   */
  label?: string
  /** The text the message asks about, such as what the reader had selected: drawn above its words. */
  quote?: string
  /** `sm` is one type step down, for a side panel. Defaults to the ChatMessageList's size around it, else `md`. */
  size?: ChatMessageSize
  /**
   * Marks a reply that is still arriving (`aria-busy`), so assistive technology waits for the whole
   * text. While a direct child is a ChatTypingIndicator or a ChatStatus, `aria-busy` is left off so
   * its status is announced.
   */
  streaming?: boolean
}

/** Whether a direct child announces a status, which `aria-busy` would hold back. */
function holdsStatus(children: React.ReactNode): boolean {
  return React.Children.toArray(children).some(
    child =>
      React.isValidElement(child) &&
      (child.type === ChatTypingIndicator || child.type === ChatStatus)
  )
}

const DEFAULT_LABELS: Record<ChatMessageRole, string> = { assistant: 'Assistant', user: 'You' }

/*
 * One turn of a conversation. The user's turn is a tinted bubble on the
 * trailing side; the assistant's is plain text across the column, or a bubble
 * with `appearance="bubble"`. Content is the host's: plain text, or markdown
 * the host renders. ChatMessage does not fetch, stream or parse anything;
 * `@atom63/agent` or another runtime supplies the turns.
 */
export function ChatMessage({
  actions,
  attachments,
  appearance = chatMessageContract.defaultAppearance,
  avatar,
  children,
  className,
  error,
  errorIcon,
  from,
  label,
  quote,
  size,
  streaming = false,
  ...props
}: ChatMessageProps): React.ReactElement {
  const resolvedSize = useChatSize(size)
  // A turn that arrives in a list already on the page enters. The mark goes once the entry has
  // begun, so a list that is hidden and shown again does not play every turn's entry.
  const listReady = React.useContext(ListReadyContext)
  const [entering, setEntering] = React.useState(listReady)
  React.useEffect(
    () => (entering ? afterFirstPaint(() => setEntering(false)) : undefined),
    [entering]
  )
  const failed = error !== undefined && error !== null && error !== false
  return (
    <article
      aria-busy={(streaming && !holdsStatus(children)) || undefined}
      aria-label={label ?? DEFAULT_LABELS[from]}
      className={cn('a63-ChatMessage', className)}
      data-appearance={from === 'user' ? 'bubble' : appearance}
      data-entering={entering ? '' : undefined}
      data-role={from}
      data-size={resolvedSize}
      data-slot="chat-message"
      data-state={failed ? 'error' : streaming ? 'streaming' : 'rest'}
      data-streaming={streaming ? '' : undefined}
      {...props}
    >
      {avatar ? (
        <div className="a63-ChatMessage-avatar" data-slot="chat-message-avatar">
          {avatar}
        </div>
      ) : null}
      <div className="a63-ChatMessage-body" data-slot="chat-message-body">
        {attachments ? (
          <div className="a63-ChatMessage-attachments" data-slot="chat-message-attachments">
            {attachments}
          </div>
        ) : null}
        {/* A reply that failed before any text arrived shows only its error. */}
        {failed && React.Children.toArray(children).every(child => child === '') ? null : (
          <div className="a63-ChatMessage-content" data-slot="chat-message-content">
            {quote ? (
              <blockquote className="a63-ChatMessage-quote" data-slot="chat-message-quote">
                {quote}
              </blockquote>
            ) : null}
            {children}
          </div>
        )}
        {failed ? (
          <div className="a63-ChatMessage-error" data-slot="chat-message-error">
            {errorIcon ?? <CircleAlert aria-hidden="true" />}
            <span>{error}</span>
          </div>
        ) : null}
        {actions ? (
          <div className="a63-ChatMessage-actions" data-slot="chat-message-actions">
            {actions}
          </div>
        ) : null}
      </div>
    </article>
  )
}
