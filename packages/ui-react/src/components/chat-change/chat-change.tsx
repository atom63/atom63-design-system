'use client'

import {
  type ChatChangeSize,
  type ChatChangeStatus,
  chatChangeContract,
} from '@atom63/ui-foundation'
import { ArrowRight, Columns2, Redo2, Undo2 } from 'lucide-react'
import * as React from 'react'

import { cn } from '../../lib/cn'
import { useChatSize } from '../../lib/chat-size'
import { useUILabels } from '../../labels'
import { Button } from '../button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleIndicator,
  type CollapsibleProps,
  CollapsibleTrigger,
} from '../collapsible'

export type ChatChangeProps = Omit<CollapsibleProps, 'children' | 'className' | 'title'> & {
  /** The values behind the sentence: ChatChangeDetail elements. With them the sentence unfolds. */
  children?: React.ReactNode
  className?: string
  /** Replaces the compare button's icon. */
  compareIcon?: React.ReactNode
  /** A small picture of the work after the change: an `img`, `svg` or `canvas`. */
  media?: React.ReactNode
  /**
   * Called with `true` when the reader holds the compare button and with `false` when they let go.
   * Show the work as it was in between. Without it there is no compare button.
   */
  onCompareChange?: (comparing: boolean) => void
  /** Called when the reader puts an undone change back. Change the work, then pass `status="applied"`. */
  onRedo?: () => void
  /** Called when the reader takes the change back. Change the work, then pass `status="undone"`. */
  onUndo?: () => void
  /** `sm` is one type step down, for a side panel. Defaults to the ChatMessageList's size around it, else `md`. */
  size?: ChatChangeSize
  /** Whether the change is in place. Defaults to applied. */
  status?: ChatChangeStatus
  /** What changed, in one sentence with its values: "Title from 60 to 110, and 2 more". */
  title: string
}

/** Whether assistive technology made the press: it has no size and no pressure, or no area to speak of. */
function isVirtualPress({ nativeEvent: event }: React.PointerEvent): boolean {
  return (
    (event.width === 0 && event.height === 0) ||
    (event.width === 1 &&
      event.height === 1 &&
      event.pressure === 0 &&
      event.detail === 0 &&
      event.pointerType === 'mouse')
  )
}

/*
 * Comparing lasts as long as the button is held, by a pointer or a key. A screen reader or a voice
 * command only clicks, or presses and lets go at once, so that click turns it on, and the next one
 * off.
 */
function useHold(enabled: boolean, onChange: ((held: boolean) => void) | undefined) {
  const [held, setHeld] = React.useState(false)
  const latest = React.useRef(onChange)
  React.useLayoutEffect(() => {
    latest.current = onChange
  })
  const active = held && enabled
  React.useEffect(() => {
    if (!active) return
    latest.current?.(true)
    return () => latest.current?.(false)
  }, [active])
  if (held && !enabled) setHeld(false)

  const release = () => setHeld(false)
  const virtualPress = React.useRef(false)
  const isHoldKey = (event: React.KeyboardEvent) => event.key === ' ' || event.key === 'Enter'
  return {
    held: active,
    props: {
      onBlur: release,
      onClick: (event: React.MouseEvent) => {
        // `detail` is 0 only for a click that no pointer made.
        if (event.detail === 0 || virtualPress.current) setHeld(now => !now)
        virtualPress.current = false
      },
      onContextMenu: (event: React.MouseEvent) => event.preventDefault(),
      onKeyDown: (event: React.KeyboardEvent) => {
        if (!isHoldKey(event)) return
        // No click follows, so the key does not toggle as well.
        event.preventDefault()
        setHeld(true)
      },
      onKeyUp: (event: React.KeyboardEvent) => {
        if (!isHoldKey(event)) return
        event.preventDefault()
        release()
      },
      onLostPointerCapture: release,
      onPointerCancel: release,
      onPointerDown: (event: React.PointerEvent) => {
        if (event.button !== 0) return
        virtualPress.current = isVirtualPress(event)
        if (virtualPress.current) return
        event.currentTarget.setPointerCapture?.(event.pointerId)
        setHeld(true)
      },
      onPointerUp: () => {
        if (!virtualPress.current) release()
      },
    },
  }
}

/*
 * One change an assistant made to the person's work, already in place: a
 * picture, a sentence, the values behind it, a button that shows how it was
 * while it is held, and undo. It changes nothing itself: the host undoes,
 * redoes and shows the old state, and passes `status` back. An undone change
 * stays, struck through, with redo in undo's place. It has no box of its own;
 * several stack in one reply. For an action that cannot be taken back, ask
 * first with ChatApproval.
 */
export function ChatChange({
  children,
  className,
  compareIcon,
  media,
  onCompareChange,
  onRedo,
  onUndo,
  size,
  status = chatChangeContract.defaultStatus,
  title,
  ...props
}: ChatChangeProps): React.ReactElement {
  const labels = useUILabels()
  const resolvedSize = useChatSize(size)
  const titleId = React.useId()
  const undone = status === 'undone'
  const compare = useHold(!undone && onCompareChange !== undefined, onCompareChange)
  const buttonSize = resolvedSize === 'sm' ? 'icon-xs' : 'icon-sm'
  const change = undone ? onRedo : onUndo
  const hasDetails = React.Children.toArray(children).length > 0

  const sentence = (
    <span className="a63-ChatChange-title" data-slot="chat-change-title" id={titleId}>
      {undone ? (
        <>
          <span className="a63-ChatChange-sr-only">{`${labels.undone}:`}</span>{' '}
        </>
      ) : null}
      {compare.held ? labels.howItWas : title}
    </span>
  )

  return (
    <Collapsible
      aria-labelledby={titleId}
      className={cn('a63-ChatChange', className)}
      data-comparing={compare.held ? '' : undefined}
      data-media={media ? '' : undefined}
      data-size={resolvedSize}
      data-slot="chat-change"
      data-status={status}
      role="group"
      {...props}
    >
      <div className="a63-ChatChange-header">
        {media ? (
          <span aria-hidden="true" className="a63-ChatChange-media" data-slot="chat-change-media">
            {media}
          </span>
        ) : null}
        <span className="a63-ChatChange-sentence">
          {hasDetails ? (
            <CollapsibleTrigger className="a63-ChatChange-trigger" data-slot="chat-change-trigger">
              {sentence}
              <CollapsibleIndicator />
            </CollapsibleTrigger>
          ) : (
            sentence
          )}
        </span>
        {onCompareChange || change ? (
          <span className="a63-ChatChange-actions" data-slot="chat-change-actions">
            {onCompareChange ? (
              <Button
                aria-describedby={titleId}
                aria-label={labels.compare}
                aria-pressed={compare.held}
                className="a63-ChatChange-compare"
                data-slot="chat-change-compare"
                disabled={undone}
                size={buttonSize}
                tone="muted"
                variant="ghost"
                {...compare.props}
              >
                {compareIcon ?? <Columns2 aria-hidden />}
              </Button>
            ) : null}
            {change ? (
              <Button
                aria-describedby={titleId}
                aria-label={undone ? labels.redo : labels.undo}
                data-slot="chat-change-undo"
                onClick={change}
                size={buttonSize}
                tone="muted"
                variant="ghost"
              >
                {undone ? <Redo2 aria-hidden /> : <Undo2 aria-hidden />}
              </Button>
            ) : null}
          </span>
        ) : null}
      </div>
      {hasDetails ? (
        <CollapsibleContent className="a63-ChatChange-content" data-slot="chat-change-content">
          <ul className="a63-ChatChange-list">{children}</ul>
        </CollapsibleContent>
      ) : null}
    </Collapsible>
  )
}

export type ChatChangeDetailProps = Omit<React.ComponentProps<'li'>, 'children'> & {
  /** What the value was. Leave it out for something added. */
  from?: React.ReactNode
  /** The value's name: "Title size". */
  label: React.ReactNode
  /** What the value is now. */
  to: React.ReactNode
}

/* One value behind a ChatChange: its name, what it was and what it is now. */
export function ChatChangeDetail({
  className,
  from,
  label,
  to,
  ...props
}: ChatChangeDetailProps): React.ReactElement {
  const labels = useUILabels()
  return (
    <li className={cn('a63-ChatChangeDetail', className)} data-slot="chat-change-detail" {...props}>
      <span className="a63-ChatChangeDetail-label">{label}</span>{' '}
      <span className="a63-ChatChangeDetail-values">
        {from === undefined ? null : (
          <>
            <span>{from}</span>
            <ArrowRight aria-hidden />
            <span className="a63-ChatChange-sr-only">{` ${labels.valueTo} `}</span>
          </>
        )}
        <span>{to}</span>
      </span>
    </li>
  )
}
