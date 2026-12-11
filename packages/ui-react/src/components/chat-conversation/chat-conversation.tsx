'use client'

import { ArrowDown } from 'lucide-react'
import * as React from 'react'

import { cn } from '../../lib/cn'
import { useUILabels } from '../../labels'
import { Button } from '../button'
import { ScrollArea } from '../scroll-area'
import { useChatAutoScroll } from './use-chat-auto-scroll'

export type ChatConversationProps = React.ComponentProps<'div'> & {
  /** Replaces the jump button's arrow. */
  jumpIcon?: React.ReactNode
  /** The jump button's text. Defaults to the `jumpToLatest` label ("Jump to latest"). */
  jumpLabel?: string
  /** The scrolling element, for a host that reads or sets its scroll position. */
  viewportRef?: React.Ref<HTMLDivElement>
}

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null): void {
  if (typeof ref === 'function') ref(value)
  else if (ref) ref.current = value
}

/*
 * The scrolling viewport of an assistant chat; put a ChatMessageList in it and
 * name the list (`aria-label="Conversation"`), not this viewport. It
 * starts at the newest turn and stays there while a reply streams in. When the
 * reader scrolls up to read, it stops following and shows a jump-to-latest
 * button above its bottom edge, which scrolls back and follows again. The
 * button fades and rises in and fades out; with reduced motion it appears and
 * the scroll jumps at once. Only the vertical axis scrolls, so a wide code
 * block scrolls inside its own box. It fills the height its parent gives it:
 * put it in a flex column between the header and the ChatComposer. Use
 * `useChatAutoScroll` for the same behaviour on a scroll container of your own.
 */
export function ChatConversation({
  children,
  className,
  jumpIcon,
  jumpLabel,
  viewportRef,
  ...props
}: ChatConversationProps): React.ReactElement {
  const labels = useUILabels()
  const ownRef = React.useRef<HTMLDivElement>(null)
  const setViewport = React.useCallback(
    (element: HTMLDivElement | null) => {
      ownRef.current = element
      assignRef(viewportRef, element)
    },
    [viewportRef]
  )
  const { following, scrollToLatest } = useChatAutoScroll(ownRef)

  return (
    <div
      className={cn('a63-ChatConversation', className)}
      data-slot="chat-conversation"
      data-state={following ? 'following' : 'scrolled-up'}
      {...props}
    >
      <ScrollArea
        className="a63-ChatConversation-viewport"
        data-slot="chat-conversation-viewport"
        orientation="vertical"
        scrollFade="vertical"
        showScrollbarOnHover
        viewportRef={setViewport}
      >
        <div className="a63-ChatConversation-content" data-slot="chat-conversation-content">
          {children}
        </div>
      </ScrollArea>
      <Button
        aria-hidden={following || undefined}
        className="a63-ChatConversation-jump"
        data-slot="chat-conversation-jump"
        inert={following}
        onClick={() => scrollToLatest()}
        shape="round"
        size="sm"
        tabIndex={following ? -1 : undefined}
        variant="raised"
      >
        {jumpIcon ?? <ArrowDown aria-hidden />}
        {jumpLabel ?? labels.jumpToLatest}
      </Button>
    </div>
  )
}
