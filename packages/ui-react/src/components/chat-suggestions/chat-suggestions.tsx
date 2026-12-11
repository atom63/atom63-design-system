'use client'

import * as React from 'react'

import { cn } from '../../lib/cn'
import { useUILabels } from '../../labels'
import { Button } from '../button'

export type ChatSuggestionsProps = Omit<React.ComponentProps<'div'>, 'onSelect'> & {
  /** Disables every suggestion, such as while a reply is streaming. */
  disabled?: boolean
  /** Called with the suggestion the reader pressed; send it as their message. */
  onSelect: (suggestion: string) => void
  /** The prompts to offer, each a short sentence. Three or four that fit on one line read best. */
  suggestions: readonly string[]
}

/*
 * A few prompts the reader can send with one press, for an empty conversation:
 * put it above the ChatComposer and stop rendering it once the conversation
 * starts. Each suggestion is an outline Button with round ends on one line; the
 * row wraps in a narrow column. It is a named group ("Suggestions" by default, the
 * `suggestions` label; pass `aria-label` to change it). It sends nothing
 * itself: `onSelect` hands the prompt to the host.
 */
export function ChatSuggestions({
  className,
  disabled = false,
  onSelect,
  suggestions,
  ...props
}: ChatSuggestionsProps): React.ReactElement | null {
  const labels = useUILabels()
  if (suggestions.length === 0) return null
  return (
    <div
      aria-label={labels.suggestions}
      className={cn('a63-ChatSuggestions', className)}
      data-slot="chat-suggestions"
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
          size="sm"
          variant="outline"
        >
          {suggestion}
        </Button>
      ))}
    </div>
  )
}
