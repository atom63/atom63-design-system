'use client'

import type { ChatSuggestionsSize } from '@atom63/ui-foundation'
import * as React from 'react'

import { useChatSize } from '../../lib/chat-size'
import { cn } from '../../lib/cn'
import { mergeRefs } from '../../lib/merge-refs'
import { useExit } from '../../lib/use-exit'
import { useUILabels } from '../../labels'
import { Button } from '../button'

export type ChatSuggestionsProps = Omit<React.ComponentProps<'div'>, 'onSelect'> & {
  /** Disables every suggestion, such as while a reply is streaming. */
  disabled?: boolean
  /** Called with the suggestion the reader pressed; send it as their message. */
  onSelect: (suggestion: string) => void
  /**
   * Whether the suggestions are on offer. Pass `false` once the conversation starts, rather than
   * dropping the component, and they fade out before they unmount.
   */
  open?: boolean
  /** `sm` draws smaller pills, for a side panel. Defaults to `md`. */
  size?: ChatSuggestionsSize
  /** The prompts to offer, each a short sentence. Three or four that fit on one line read best. */
  suggestions: readonly string[]
}

/*
 * A few prompts the reader can send with one press, for an empty conversation:
 * put it above the ChatComposer and pass `open={false}` once the conversation
 * starts. Each suggestion is an outline Button with round ends on one line; the
 * row wraps in a narrow column. It is a named group ("Suggestions" by default, the
 * `suggestions` label; pass `aria-label` to change it). It sends nothing
 * itself: `onSelect` hands the prompt to the host.
 */
export function ChatSuggestions({
  className,
  disabled = false,
  onSelect,
  open = true,
  ref: refProp,
  size,
  suggestions,
  ...props
}: ChatSuggestionsProps): React.ReactElement | null {
  const labels = useUILabels()
  const resolvedSize = useChatSize(size)
  const { leaving, ref, shown } = useExit<true, HTMLDivElement>(open ? true : null)
  const setRef = React.useMemo(() => mergeRefs(ref, refProp), [ref, refProp])
  if (!shown || suggestions.length === 0) return null
  return (
    <div
      aria-label={labels.suggestions}
      className={cn('a63-ChatSuggestions', className)}
      data-closing={leaving ? '' : undefined}
      data-size={resolvedSize}
      data-slot="chat-suggestions"
      inert={leaving}
      ref={setRef}
      role="group"
      {...props}
    >
      {suggestions.map(suggestion => (
        <Button
          className="a63-ChatSuggestion"
          data-slot="chat-suggestion"
          disabled={disabled}
          key={suggestion}
          onClick={() => onSelect(suggestion)}
          shape="round"
          size={resolvedSize === 'sm' ? 'xs' : 'sm'}
          variant="outline"
        >
          {suggestion}
        </Button>
      ))}
    </div>
  )
}
