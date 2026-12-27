'use client'

import {
  type ChatStatusSize,
  type ChatStatusStatus,
  chatStatusContract,
} from '@atom63/ui-foundation'
import { CircleAlert, CircleQuestionMark, CircleSlash, CircleStop } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import * as React from 'react'

import { useUILabels } from '../../labels'
import { useChatSize } from '../../lib/chat-size'
import { cn } from '../../lib/cn'

export type ChatStatusProps = Omit<React.ComponentProps<'span'>, 'children'> & {
  /** One control at the end of the line, such as a Stop, Continue or Sign in Button. */
  action?: React.ReactNode
  /**
   * Whether a screen reader hears each change, as a polite status. Turn it off for the rows of a
   * list, which would talk over each other; the words are plain text then. Defaults to true.
   */
  announce?: boolean
  /** What is happening, in a few words: "Reading the settings page". Changing it swaps the words. */
  children: string
  /** Replaces the status's icon, or gives `working` one. `null` draws none. */
  icon?: React.ReactNode
  size?: ChatStatusSize
  /** When the work began, as a Date or epoch milliseconds: the line counts the seconds from it while working. */
  startedAt?: Date | number
  /**
   * Where the work stands. `working` (the default) runs; `waiting` needs the person's answer;
   * `stopped` was stopped by the person; `error` failed; `blocked` cannot start until the person
   * does something, such as signing in or waiting for a limit to reset.
   */
  status?: ChatStatusStatus
}

const ICONS: Record<ChatStatusStatus, React.ReactNode> = {
  blocked: <CircleSlash />,
  error: <CircleAlert />,
  stopped: <CircleStop />,
  waiting: <CircleQuestionMark />,
  working: null,
}

/** Whole seconds since `startedAt`, once a second; null before the first tick, and on the server. */
function useElapsed(startedAt: number | undefined): number | null {
  const [now, setNow] = React.useState<number | null>(null)
  React.useEffect(() => {
    if (startedAt === undefined) return
    const tick = () => setNow(Date.now())
    const first = setTimeout(tick, 0)
    const timer = setInterval(tick, 1000)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [startedAt])
  if (startedAt === undefined || now === null) return null
  return Math.max(0, Math.floor((now - startedAt) / 1000))
}

/** The words for a screen reader, in a status that exists before its text. */
function Announcement({ children }: { children: string }): React.ReactElement {
  const [ready, setReady] = React.useState(false)
  React.useEffect(() => {
    // After the empty region is in the accessibility tree, not with it.
    const timer = setTimeout(() => setReady(true), 100)
    return () => clearTimeout(timer)
  }, [])
  return (
    <span className="a63-ChatStatus-announcement" role="status">
      {ready ? children : null}
    </span>
  )
}

/*
 * One line that says where an assistant's work stands. While it works, the words
 * carry a slow sheen and the line counts the seconds; when the words change, the
 * old ones leave as the new ones arrive. In every other status it says why
 * nothing is moving, with an icon and room for the one action that moves it on.
 * ChatSteps keeps the record of the steps; this is the step it is on now. It
 * holds no state of the run: the host passes the status and the words.
 */
export function ChatStatus({
  action,
  announce = true,
  children,
  className,
  icon,
  size,
  startedAt,
  status = chatStatusContract.defaultStatus,
  ...props
}: ChatStatusProps): React.ReactElement {
  const labels = useUILabels()
  const resolvedSize = useChatSize(size)
  const reduceMotion = useReducedMotion()
  const working = status === 'working'
  const elapsed = useElapsed(working ? startedAt?.valueOf() : undefined)
  const drawnIcon = icon === undefined ? ICONS[status] : icon

  // The words on their way out stay until their exit ends. The first words do not animate in.
  const [words, setWords] = React.useState<{
    current: string
    leaving: string | null
    swapped: boolean
  }>({ current: children, leaving: null, swapped: false })
  if (words.current !== children) {
    setWords({ current: children, leaving: words.current, swapped: true })
  }

  return (
    <span
      className={cn('a63-ChatStatus', className)}
      data-size={resolvedSize}
      data-slot="chat-status"
      data-status={status}
      {...props}
    >
      {announce ? <Announcement>{children}</Announcement> : null}
      {drawnIcon ? (
        <span aria-hidden="true" className="a63-ChatStatus-icon" data-slot="chat-status-icon">
          {drawnIcon}
        </span>
      ) : null}
      <span
        aria-hidden={announce || undefined}
        className="a63-ChatStatus-label"
        data-slot="chat-status-label"
      >
        {words.leaving !== null && !reduceMotion ? (
          <span
            aria-hidden="true"
            className="a63-ChatStatus-words"
            data-leaving=""
            key={`leaving ${words.leaving}`}
            onAnimationEnd={() => setWords(now => ({ ...now, leaving: null }))}
          >
            {words.leaving}
          </span>
        ) : null}
        <span
          className="a63-ChatStatus-words"
          data-entering={words.swapped ? '' : undefined}
          key={children}
        >
          {children}
        </span>
      </span>
      {elapsed === null ? null : (
        <span aria-hidden="true" className="a63-ChatStatus-elapsed" data-slot="chat-status-elapsed">
          {labels.elapsed(elapsed)}
        </span>
      )}
      {action ? (
        <span className="a63-ChatStatus-action" data-slot="chat-status-action">
          {action}
        </span>
      ) : null}
    </span>
  )
}
