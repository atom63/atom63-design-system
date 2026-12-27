'use client'

import {
  type ChatComposerLayout,
  type ChatComposerStatus,
  chatComposerContract,
} from '@atom63/ui-foundation'
import { ArrowUp, AudioLines, Square } from 'lucide-react'
import * as React from 'react'

import { cn } from '../../lib/cn'
import { Button } from '../button'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupTextarea,
  type InputGroupTextareaProps,
} from '../input/input-group'

export type ChatComposerProps = Omit<
  React.ComponentProps<'form'>,
  'children' | 'defaultValue' | 'onChange' | 'onSubmit'
> & {
  /** Controls after the attach slot and before the send button, such as a model picker or a mic button. */
  actions?: React.ReactNode
  /** A leading control, usually a `+` button that attaches a file. */
  attach?: React.ReactNode
  /** The starting text when the composer owns its value. */
  defaultValue?: string
  /** Disables the field and the send button. */
  disabled?: boolean
  /** A line under the field, such as "AI can make mistakes. Check important info." */
  footnote?: React.ReactNode
  /** The field's accessible name. Defaults to "Message". */
  label?: string
  /**
   * `inline` (the default) is one pill row: the attach slot, the field, then the
   * actions and the send button. It grows into a block, the controls in a row
   * under the text, once the text wraps. `stacked` always keeps the controls in
   * a row under the field.
   */
  layout?: ChatComposerLayout
  /** Called with the new text on every change. */
  onValueChange?: (value: string) => void
  /** Called when the reader stops a reply with the stop button. */
  onStop?: () => void
  /**
   * Starts voice mode. When it is given, an empty idle composer shows a voice
   * button in place of the send button, as most assistants do.
   */
  onVoice?: () => void
  /**
   * Called with the text when the reader sends it, with the send button or
   * Enter. When the composer owns its value it clears the field after.
   */
  onSubmit?: (value: string) => void
  placeholder?: string
  /**
   * The text Up arrow brings back into an empty field, usually the reader's last message, so
   * they can edit it and send it again.
   */
  recallValue?: string
  /** Replaces the send icon (an arrow). */
  sendIcon?: React.ReactNode
  /** The send button's accessible name. Defaults to "Send message". */
  sendLabel?: string
  /** `submitted` or `streaming` turns the send button into a stop button. Defaults to idle. */
  status?: ChatComposerStatus
  /** Replaces the stop icon (a square). */
  stopIcon?: React.ReactNode
  /** The stop button's accessible name. Defaults to "Stop response". */
  stopLabel?: string
  /** Whether Enter sends (Shift+Enter adds a line). Defaults to true with a fine pointer and
   *  false on a touchscreen, where the soft keyboard has no Shift+Enter: there Enter adds a
   *  line and the send button sends. */
  submitOnEnter?: boolean
  /** Props for the textarea, such as `ref`, `name`, `autoFocus` or `maxLength`. */
  textareaProps?: Omit<
    InputGroupTextareaProps,
    'defaultValue' | 'disabled' | 'onChange' | 'placeholder' | 'value'
  >
  /** The text, when the host owns it (pair it with `onValueChange`). */
  value?: string
  /** Replaces the voice icon (sound bars). */
  voiceIcon?: React.ReactNode
  /** The voice button's accessible name. Defaults to "Start voice mode". */
  voiceLabel?: string
}

const coarseQuery = '(pointer: coarse)'

/* True on a touchscreen (a coarse primary pointer); false on the server. */
function useCoarsePointer(): boolean {
  return React.useSyncExternalStore(
    onChange => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {}
      const query = window.matchMedia(coarseQuery)
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    },
    () => typeof window !== 'undefined' && Boolean(window.matchMedia?.(coarseQuery).matches),
    () => false
  )
}

/* True when the text runs past one line of the field. */
function wraps(field: HTMLTextAreaElement): boolean {
  const style = getComputedStyle(field)
  const line = Number.parseFloat(style.lineHeight)
  if (!Number.isFinite(line)) return false
  const padding = Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom)
  return field.scrollHeight - (padding || 0) > line * 1.5
}

/*
 * True while an input method owns the key. Safari ends the composition before it reports the Enter
 * that picked the word, so `isComposing` is already false there and only the key code 229 tells.
 */
function isComposing(event: React.KeyboardEvent): boolean {
  return event.nativeEvent.isComposing || event.keyCode === 229
}

/*
 * Stop, voice and send are one button, so it keeps focus as it changes. The press that stopped a
 * reply can go on over send: the second click of a double click, or a held Enter. These drop it.
 */
const freshPressOnly = {
  onClick: (event: React.MouseEvent) => {
    if (event.detail > 1) event.preventDefault()
  },
  onKeyDown: (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && event.repeat) event.preventDefault()
  },
}

/*
 * The message field at the bottom of a chat: a rounded field with a textarea
 * that grows with its text, the attach slot on the leading side and the
 * actions and send button on the trailing side. Inline, they share one pill
 * row until the text wraps, then the field takes the full width and the
 * controls move to a row under it (back to one row once the text is shorter
 * than where it wrapped and has no line breaks). Enter sends and Shift+Enter
 * starts a new line (an input method's composition is left alone); on a
 * touchscreen Enter starts a new line and the send button sends. While a
 * reply is submitted or streaming, the send button becomes a stop button and
 * Enter does not send, and Escape stops it. Up arrow in an empty field brings
 * back `recallValue`, the last message, to edit and send again. The send,
 * stop and voice buttons are neutral solid circles. Built from InputGroup, Textarea and Button; it sends nothing
 * itself, `onSubmit` hands the text to the host.
 */
export function ChatComposer({
  actions,
  attach,
  className,
  defaultValue = '',
  disabled = false,
  footnote,
  label = 'Message',
  layout = chatComposerContract.defaultLayout,
  onStop,
  onVoice,
  onSubmit,
  onValueChange,
  placeholder,
  recallValue,
  sendIcon,
  sendLabel = 'Send message',
  status = 'idle',
  stopIcon,
  stopLabel = 'Stop response',
  submitOnEnter: submitOnEnterProp,
  textareaProps,
  value: valueProp,
  voiceIcon,
  voiceLabel = 'Start voice mode',
  ...props
}: ChatComposerProps): React.ReactElement {
  const coarse = useCoarsePointer()
  const submitOnEnter = submitOnEnterProp ?? !coarse
  const [ownValue, setOwnValue] = React.useState(defaultValue)
  const controlled = valueProp !== undefined
  const value = controlled ? valueProp : ownValue
  const busy = status !== 'idle'
  const empty = value.trim() === ''
  const canSend = !disabled && !busy && !empty
  // The text length at which the inline row wrapped; null while it fits.
  const [wrappedAt, setWrappedAt] = React.useState<number | null>(null)
  const multiline =
    layout === 'inline' &&
    (value.includes('\n') || (wrappedAt !== null && value.length >= wrappedAt))

  // Measured after every change of the text, whoever makes it: typing, a starting value, a recalled
  // message or the host. Once the field is a block, its width says nothing about the row.
  const groupRef = React.useRef<HTMLDivElement>(null)
  React.useLayoutEffect(() => {
    if (layout !== 'inline' || multiline) return
    const field = groupRef.current?.querySelector('textarea')
    // An empty field is as tall as its placeholder, which may wrap where the text will not.
    setWrappedAt(value && field && wraps(field) ? value.length : null)
  }, [layout, multiline, value])

  const setValue = (next: string) => {
    if (!controlled) setOwnValue(next)
    onValueChange?.(next)
  }

  const send = () => {
    if (!canSend) return
    onSubmit?.(value)
    if (!controlled) setOwnValue('')
  }

  const { onKeyDown, ...fieldProps } = textareaProps ?? {}

  return (
    <form
      className={cn('a63-ChatComposer', className)}
      data-disabled={disabled ? '' : undefined}
      data-layout={layout}
      data-multiline={multiline ? '' : undefined}
      data-slot="chat-composer"
      data-status={status}
      onSubmit={event => {
        event.preventDefault()
        send()
      }}
      {...props}
    >
      <InputGroup className="a63-ChatComposer-group" disabled={disabled} ref={groupRef}>
        <InputGroupTextarea
          aria-label={label}
          data-slot="chat-composer-field"
          rows={1}
          textareaClassName="a63-ChatComposer-field"
          {...fieldProps}
          disabled={disabled}
          enterKeyHint={submitOnEnter ? 'send' : 'enter'}
          onChange={event => setValue(event.currentTarget.value)}
          onKeyDown={event => {
            onKeyDown?.(event)
            if (event.defaultPrevented || isComposing(event)) return
            if (event.key === 'Escape' && busy && onStop) {
              event.preventDefault()
              onStop()
              return
            }
            if (event.key === 'ArrowUp' && value === '' && recallValue) {
              event.preventDefault()
              const field = event.currentTarget
              setValue(recallValue)
              requestAnimationFrame(() => {
                field.setSelectionRange(recallValue.length, recallValue.length)
              })
              return
            }
            if (!submitOnEnter) return
            if (event.key !== 'Enter' || event.shiftKey) return
            event.preventDefault()
            send()
          }}
          placeholder={placeholder}
          value={value}
        />
        {attach ? (
          <InputGroupAddon
            align="inline-start"
            className="a63-ChatComposer-attach"
            data-slot="chat-composer-attach"
          >
            {attach}
          </InputGroupAddon>
        ) : null}
        <InputGroupAddon
          align="inline-end"
          className="a63-ChatComposer-actions"
          data-slot="chat-composer-actions"
        >
          {actions}
          {busy ? (
            <Button
              aria-label={stopLabel}
              className="a63-ChatComposer-submit"
              data-slot="chat-composer-submit"
              disabled={disabled}
              onClick={event => {
                // Going idle in this click makes the button a submit button before the browser acts
                // on the click, which would send the draft.
                event.preventDefault()
                onStop?.()
              }}
              shape="round"
              size="icon-sm"
              variant="default"
            >
              {stopIcon ?? <Square aria-hidden fill="currentColor" />}
            </Button>
          ) : onVoice && empty ? (
            <Button
              aria-label={voiceLabel}
              className="a63-ChatComposer-submit"
              data-slot="chat-composer-submit"
              disabled={disabled}
              {...freshPressOnly}
              onClick={event => {
                if (event.detail <= 1) onVoice()
              }}
              shape="round"
              size="icon-sm"
              variant="default"
            >
              {voiceIcon ?? <AudioLines aria-hidden />}
            </Button>
          ) : (
            <Button
              aria-label={sendLabel}
              className="a63-ChatComposer-submit"
              data-slot="chat-composer-submit"
              disabled={!canSend}
              shape="round"
              size="icon-sm"
              type="submit"
              variant="default"
              {...freshPressOnly}
            >
              {sendIcon ?? <ArrowUp aria-hidden />}
            </Button>
          )}
        </InputGroupAddon>
      </InputGroup>
      {footnote ? (
        <p className="a63-ChatComposer-footnote" data-slot="chat-composer-footnote">
          {footnote}
        </p>
      ) : null}
    </form>
  )
}
