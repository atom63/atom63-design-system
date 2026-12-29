import type { ChatComposerSize, ChatComposerStatus, ChatStepStatus } from '@atom63/ui-foundation'
import {
  Button,
  ChatApproval,
  ChatAttachment,
  ChatAttachments,
  ChatComposer,
  ChatMessage,
  ChatMessageList,
  ChatSource,
  ChatSources,
  ChatStatus,
  ChatStep,
  ChatSteps,
  ChatSuggestions,
  ChatTypingIndicator,
  Collapsible,
  CollapsibleContent,
  CopyButton,
  ScrollArea,
  useChatAutoScroll,
} from '@atom63/ui-react'
import { Plus, SquarePen, ThumbsDown, ThumbsUp, X } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'

export const template = {
  id: 'chat-panel',
  kind: 'block',
  title: 'Chat panel',
  description:
    'An AI assistant beside the product: a side panel with a header, the transcript (user bubbles with their attachments, plain assistant replies with thinking and tool steps, approval requests, sources, typing dots and copy and feedback actions, and a line with a way on when a reply stopped or failed), a start screen with suggestion chips when the conversation is empty, and the composer with send and stop and the AI disclaimer. `ChatThread` is the same conversation without the panel, for a full page. Wire it to `@atom63/agent` or any runtime through props.',
  category: 'ai',
  tags: [
    'chat',
    'assistant',
    'ai',
    'ai assistant',
    'agent',
    'copilot',
    'conversation',
    'messages',
    'side panel',
    'composer',
    'prompt',
    'suggestions',
  ],
  readiness: 'draft',
} as const

export interface ChatPanelStep {
  label: string
  status: ChatStepStatus
}

/*
 * The parts of a message, in the order they streamed. The shapes match
 * `AgentMessagePart` from `@atom63/agent`, so a host passes `message.parts`
 * straight through; the block does not import the runtime.
 */
export type ChatPanelPart =
  | { text: string; type: 'text' }
  | { state: 'done' | 'streaming'; text: string; type: 'reasoning' }
  | {
      approval?: { approved?: boolean; id: string; reason?: string }
      errorText?: string
      input?: unknown
      inputText?: string
      output?: unknown
      state:
        | 'approval-requested'
        | 'approval-responded'
        | 'input-available'
        | 'input-streaming'
        | 'output-available'
        | 'output-denied'
        | 'output-error'
      toolCallId: string
      toolName: string
      type: 'tool'
    }
  | {
      filename?: string
      mediaType?: string
      sourceId: string
      title?: string
      type: 'source'
      url?: string
    }
  | { filename?: string; mediaType: string; type: 'file'; url: string }
  | { data: unknown; id?: string; name: string; type: 'data' }

type ToolPart = Extract<ChatPanelPart, { type: 'tool' }>

export interface ChatPanelMessage {
  /**
   * What the assistant is doing now, such as "Reading the settings page". While the reply streams
   * it shows as a ChatStatus, in place of the typing dots.
   */
  activity?: string
  /** Why the reply failed, such as `AgentMessage.error.message`. Shown under what had arrived. */
  error?: string
  from: 'assistant' | 'user'
  id: string
  /**
   * The message's parts, such as `AgentMessage.parts`. When given they draw the message: text,
   * thinking and tool steps, approval requests, sources and files. Without them, `text` and
   * `steps` do.
   */
  parts?: readonly ChatPanelPart[]
  /** False when asking again cannot help, such as `AgentMessage.error.retryable`. Defaults to true. */
  retryable?: boolean
  /** When the work began, in epoch milliseconds: `activity` counts the seconds from it. */
  startedAt?: number
  /** Tool or thinking steps shown above an assistant reply, when the message has no `parts`. */
  steps?: readonly ChatPanelStep[]
  /** True when the person stopped the reply, such as an `AgentMessage` whose status is `stopped`. */
  stopped?: boolean
  /** True while the reply is still arriving. */
  streaming?: boolean
  /** The message's text, when it has no `parts`; with parts, the text parts joined. */
  text: string
}

export interface ChatThreadProps {
  /** A leading composer control, such as an attach button; a `+` button by default. */
  attach?: ReactNode
  /** The line under the composer. */
  disclaimer?: string
  /** The start screen's heading when there are no messages. */
  greeting?: string
  /**
   * `panel` fills a narrow column; `page` centres a 48rem reading column (the composer's width
   * too). In both, replies are plain text at the column's full width.
   */
  layout?: 'page' | 'panel'
  messages: readonly ChatPanelMessage[]
  /**
   * A line over the composer for what stands in the way of the next message, such as a `blocked`
   * ChatStatus that says when the limit resets or offers to sign in.
   */
  notice?: ReactNode
  /**
   * Answers a tool call that asked for approval, such as `runtime.respondToApproval({
   * approvalId, approved })`. Without it, approval requests show without their buttons.
   */
  onApproval?: (approvalId: string, approved: boolean) => void
  /** Adds thumbs up and down to finished replies. */
  onFeedback?: (messageId: string, value: 'down' | 'up') => void
  /** Asks again for the last reply, when it failed or was stopped, such as `runtime.retry(id)`. */
  onRetry?: (messageId: string) => void
  /** Draws a `data` part, such as a chart or a card the product owns. */
  renderData?: (part: Extract<ChatPanelPart, { type: 'data' }>) => ReactNode
  /** What an approval request will change: the files, the recipient, the amount. */
  toolDetail?: (part: ToolPart) => ReactNode
  /** The words for a tool call, such as "Searched October transactions"; the tool's name by default. */
  toolLabel?: (part: ToolPart) => string
  onSend: (text: string) => void
  onStop?: () => void
  placeholder?: string
  /** `sm` is one type step down, for a panel in a dense tool. Keep `md` on phones and on a page. */
  size?: ChatComposerSize
  /** `submitted` or `streaming` turns send into stop. */
  status?: ChatComposerStatus
  /** Starter prompts on the start screen; one tap sends it. */
  suggestions?: readonly string[]
}

/** "searchTransactions" or "search_transactions" to "Search transactions". */
function humanize(name: string): string {
  const words = name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .toLowerCase()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

function toolStatus(part: ToolPart): ChatStepStatus {
  switch (part.state) {
    case 'output-available':
      return 'complete'
    case 'output-error':
      return 'error'
    case 'approval-requested':
    case 'output-denied':
      return 'pending'
    case 'approval-responded':
      return part.approval?.approved === false ? 'pending' : 'running'
    default:
      return 'running'
  }
}

type PartGroup =
  | { kind: 'steps'; parts: (ToolPart | Extract<ChatPanelPart, { type: 'reasoning' }>)[] }
  | { kind: 'part'; part: ChatPanelPart }

/*
 * Consecutive thinking and tool parts fold under one ChatSteps; every other
 * part stands on its own, in the order it streamed. Sources gather at the end
 * of the reply, files at its start.
 */
function groupParts(parts: readonly ChatPanelPart[]): PartGroup[] {
  const groups: PartGroup[] = []
  for (const part of parts) {
    if (part.type === 'source' || part.type === 'file') continue
    if (part.type === 'tool' || part.type === 'reasoning') {
      const last = groups.at(-1)
      if (last?.kind === 'steps') last.parts.push(part)
      else groups.push({ kind: 'steps', parts: [part] })
    } else {
      groups.push({ kind: 'part', part })
    }
  }
  return groups
}

function Files({ parts }: { parts: readonly ChatPanelPart[] }) {
  const files = parts.filter(part => part.type === 'file')
  return files.length ? (
    <ChatAttachments>
      {files.map(file => (
        <ChatAttachment
          filename={file.filename ?? file.mediaType}
          key={file.url}
          mediaType={file.mediaType}
          url={file.url}
        />
      ))}
    </ChatAttachments>
  ) : null
}

function Parts({
  message,
  onApproval,
  renderData,
  toolDetail,
  toolLabel = part => humanize(part.toolName),
}: {
  message: ChatPanelMessage & { parts: readonly ChatPanelPart[] }
  onApproval?: ChatThreadProps['onApproval']
  renderData?: ChatThreadProps['renderData']
  toolDetail?: ChatThreadProps['toolDetail']
  toolLabel?: ChatThreadProps['toolLabel']
}) {
  const groups = groupParts(message.parts)
  const sources = message.parts.filter(part => part.type === 'source')
  const approvals = (group: Extract<PartGroup, { kind: 'steps' }>) =>
    group.parts.filter(
      (part): part is ToolPart => part.type === 'tool' && part.approval !== undefined
    )
  return (
    <>
      <Files parts={message.parts} />
      {groups.map((group, index) => {
        if (group.kind === 'part') {
          const { part } = group
          if (part.type === 'text') {
            return (
              <p className="whitespace-pre-wrap" key={index}>
                {part.text}
              </p>
            )
          }
          return part.type === 'data' && renderData ? (
            <div key={part.id ?? index}>{renderData(part)}</div>
          ) : null
        }
        const running = group.parts.some(part =>
          part.type === 'reasoning' ? part.state === 'streaming' : toolStatus(part) === 'running'
        )
        const tools = group.parts.filter(part => part.type === 'tool').length
        const waiting = group.parts.some(
          part => part.type === 'tool' && part.state === 'approval-requested'
        )
        const label = waiting
          ? 'Waiting for your approval'
          : running
            ? 'Working'
            : tools === 0
              ? 'Thought it through'
              : `Used ${tools} ${tools === 1 ? 'tool' : 'tools'}`
        return (
          <div className="gap-item flex flex-col" key={index}>
            <ChatSteps defaultOpen={running} label={label} running={running}>
              {group.parts.map((part, step) =>
                part.type === 'reasoning' ? (
                  <ChatStep
                    description={part.text}
                    key={step}
                    status={part.state === 'streaming' ? 'running' : 'complete'}
                  >
                    {part.state === 'streaming' ? 'Thinking' : 'Thought'}
                  </ChatStep>
                ) : (
                  <ChatStep
                    description={
                      part.state === 'output-error'
                        ? part.errorText
                        : part.state === 'output-denied' || part.approval?.approved === false
                          ? 'Not run: denied'
                          : undefined
                    }
                    key={part.toolCallId}
                    status={toolStatus(part)}
                  >
                    {toolLabel(part)}
                  </ChatStep>
                )
              )}
            </ChatSteps>
            {approvals(group).map(part => {
              const approval = part.approval
              if (!approval) return null
              return (
                <ChatApproval
                  key={approval.id}
                  onAllow={onApproval ? () => onApproval(approval.id, true) : undefined}
                  onDeny={onApproval ? () => onApproval(approval.id, false) : undefined}
                  status={
                    part.state === 'approval-requested'
                      ? 'requested'
                      : approval.approved
                        ? 'allowed'
                        : 'denied'
                  }
                  title={`${toolLabel(part)}?`}
                >
                  {toolDetail?.(part)}
                </ChatApproval>
              )
            })}
          </div>
        )
      })}
      {sources.length ? (
        <ChatSources
          label={`Used ${sources.length} ${sources.length === 1 ? 'source' : 'sources'}`}
        >
          {sources.map(source => (
            <ChatSource
              description={source.url ? undefined : source.filename}
              href={source.url}
              key={source.sourceId}
              rel={source.url ? 'noopener' : undefined}
              target={source.url ? '_blank' : undefined}
              title={source.title ?? source.url ?? source.filename ?? 'Source'}
            />
          ))}
        </ChatSources>
      ) : null}
    </>
  )
}

function Reply({
  announceEnd,
  message,
  onApproval,
  onFeedback,
  onRetry,
  renderData,
  size,
  toolDetail,
  toolLabel,
}: {
  /** Whether a screen reader hears that the reply stopped or failed: only when it just did. */
  announceEnd: boolean
  message: ChatPanelMessage
  onApproval?: ChatThreadProps['onApproval']
  onFeedback?: ChatThreadProps['onFeedback']
  /** Given for the last reply only: an older one cannot be asked again in its place. */
  onRetry?: ChatThreadProps['onRetry']
  renderData?: ChatThreadProps['renderData']
  size: ChatComposerSize
  toolDetail?: ChatThreadProps['toolDetail']
  toolLabel?: ChatThreadProps['toolLabel']
}) {
  const running = message.steps?.some(step => step.status === 'running') ?? false
  const done = !message.streaming && message.text !== ''
  const retry =
    onRetry && message.retryable !== false && (message.error || message.stopped) ? (
      <Button
        onClick={() => onRetry(message.id)}
        size={size === 'sm' ? 'xs' : 'sm'}
        variant="outline"
      >
        Try again
      </Button>
    ) : undefined
  return (
    <ChatMessage
      actions={
        done ? (
          <>
            {/* Outdented by its own whitespace, so its icon lines up with the words above. */}
            <CopyButton className="-ms-2" label="Copy reply" size="icon-xs" value={message.text} />
            {onFeedback ? (
              <>
                <Button
                  aria-label="Good reply"
                  onClick={() => onFeedback(message.id, 'up')}
                  size="icon-xs"
                  tone="muted"
                  variant="ghost"
                >
                  <ThumbsUp aria-hidden />
                </Button>
                <Button
                  aria-label="Bad reply"
                  onClick={() => onFeedback(message.id, 'down')}
                  size="icon-xs"
                  tone="muted"
                  variant="ghost"
                >
                  <ThumbsDown aria-hidden />
                </Button>
              </>
            ) : null}
          </>
        ) : null
      }
      from="assistant"
      streaming={message.streaming}
    >
      {message.parts ? (
        <>
          <Parts
            message={{ ...message, parts: message.parts }}
            onApproval={onApproval}
            renderData={renderData}
            toolDetail={toolDetail}
            toolLabel={toolLabel}
          />
          {message.streaming && !message.activity && message.parts.length === 0 ? (
            <ChatTypingIndicator />
          ) : null}
        </>
      ) : null}
      {!message.parts && message.steps?.length ? (
        <ChatSteps
          defaultOpen={running}
          label={running ? 'Working' : `Used ${message.steps.length} tools`}
          running={running}
        >
          {message.steps.map(step => (
            <ChatStep key={step.label} status={step.status}>
              {step.label}
            </ChatStep>
          ))}
        </ChatSteps>
      ) : null}
      {message.parts ? null : message.text === '' && message.streaming && !message.activity ? (
        <ChatTypingIndicator />
      ) : message.text ? (
        <p className="whitespace-pre-wrap">{message.text}</p>
      ) : null}
      {message.streaming && message.activity ? (
        <ChatStatus startedAt={message.startedAt}>{message.activity}</ChatStatus>
      ) : null}
      {message.error ? (
        <ChatStatus action={retry} announce={announceEnd} status="error">
          {message.error}
        </ChatStatus>
      ) : message.stopped ? (
        <ChatStatus action={retry} announce={announceEnd} status="stopped">
          You stopped this reply
        </ChatStatus>
      ) : null}
    </ChatMessage>
  )
}

/*
 * The conversation: a scrolling transcript over the composer. With no
 * messages it shows the start screen, a greeting and suggestion chips, which
 * leave as the first turn arrives. It stays at the newest turn while the reader
 * is there. It holds no conversation state:
 * the host passes the messages and status and handles send and stop, from
 * `@atom63/agent` (map each AgentMessage to { id, from: role, parts, text:
 * getMessageText(message), streaming: status === 'streaming', stopped: status
 * === 'stopped', error: message.error?.message, retryable:
 * message.error?.retryable }, answer approvals with
 * `onApproval` and ask again with `onRetry`) or any other runtime.
 */
export function ChatThread({
  attach,
  disclaimer = 'AI can make mistakes. Check important info.',
  greeting = 'How can I help?',
  layout = 'panel',
  messages,
  notice,
  onApproval,
  onFeedback,
  onRetry,
  onSend,
  onStop,
  placeholder = 'Ask anything',
  renderData,
  size = 'md',
  status = 'idle',
  suggestions = [],
  toolDetail,
  toolLabel,
}: ChatThreadProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const last = messages.at(-1)
  // Replies that had already ended when the conversation opened: old news, not announced.
  const [endedBefore] = useState(
    () => new Set(messages.filter(entry => entry.stopped || entry.error).map(entry => entry.id))
  )

  // Follows the reply while the reader is at the newest turn, and goes back there when they send.
  const { scrollToLatest } = useChatAutoScroll(scroller)
  const lastSent = messages.filter(entry => entry.from === 'user').at(-1)?.id
  useEffect(() => {
    if (lastSent !== undefined) scrollToLatest('auto')
  }, [lastSent, scrollToLatest])

  const empty = messages.length === 0
  const column = layout === 'page' ? 'mx-auto w-full max-w-3xl' : 'w-full'
  const field = (
    <ChatComposer
      attach={
        attach ?? (
          <Button
            aria-label="Attach a file"
            shape="round"
            size={size === 'sm' ? 'icon-sm' : 'icon'}
            tone="muted"
            variant="ghost"
          >
            <Plus aria-hidden />
          </Button>
        )
      }
      footnote={disclaimer}
      onStop={onStop}
      onSubmit={onSend}
      placeholder={placeholder}
      size={size}
      status={status}
    />
  )
  const composer = notice ? (
    <div className="gap-item flex flex-col">
      {notice}
      {field}
    </div>
  ) : (
    field
  )

  // One tree for the start screen and the conversation: the composer keeps its focus and draft, and
  // moves down to its place as the greeting and the suggestions leave.
  return (
    <div
      className={['flex min-h-0 flex-1 flex-col', empty && 'scrollbar-reveal overflow-y-auto']
        .filter(Boolean)
        .join(' ')}
    >
      <ScrollArea
        className="min-h-0 flex-1"
        orientation="vertical"
        // The message list inside is the one tab stop; its arrow keys scroll this viewport.
        viewportProps={{ tabIndex: -1 }}
        viewportRef={scroller}
      >
        <div className={['px-inset', !empty && 'py-6'].filter(Boolean).join(' ')}>
          <ChatMessageList
            aria-label="Conversation"
            className={column}
            size={size}
            tabIndex={empty ? undefined : 0}
          >
            {messages.map(message =>
              message.from === 'user' ? (
                <ChatMessage
                  attachments={message.parts ? <Files parts={message.parts} /> : undefined}
                  from="user"
                  key={message.id}
                >
                  {message.text}
                </ChatMessage>
              ) : (
                <Reply
                  announceEnd={message === last && !endedBefore.has(message.id)}
                  key={message.id}
                  message={message}
                  onApproval={onApproval}
                  onFeedback={onFeedback}
                  onRetry={message === last ? onRetry : undefined}
                  renderData={renderData}
                  size={size}
                  toolDetail={toolDetail}
                  toolLabel={toolLabel}
                />
              )
            )}
          </ChatMessageList>
        </div>
      </ScrollArea>
      <div className="px-inset pb-4">
        <div className={column}>
          <Collapsible open={empty}>
            <CollapsibleContent>
              <h2
                className={[
                  'font-heading text-foreground pb-section text-center font-semibold',
                  layout === 'page' ? 'text-3xl' : 'text-xl',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {greeting}
              </h2>
            </CollapsibleContent>
          </Collapsible>
          {composer}
          <Collapsible open={empty && suggestions.length > 0}>
            <CollapsibleContent>
              <ChatSuggestions
                className="pt-section justify-center"
                onSelect={onSend}
                open={empty}
                size={size}
                suggestions={suggestions}
              />
            </CollapsibleContent>
          </Collapsible>
        </div>
      </div>
      <div
        aria-hidden
        className={[
          'min-h-0 basis-0 transition-[flex-grow] duration-(--a63-motion-duration-normal) ease-(--a63-motion-ease-standard) motion-reduce:transition-none',
          empty ? 'grow' : 'grow-0',
        ]
          .filter(Boolean)
          .join(' ')}
      />
    </div>
  )
}

export interface ChatPanelProps extends ChatThreadProps {
  /** Closes the panel; the close button is drawn only when it is given. */
  onClose?: () => void
  /** Starts a new conversation; the button is drawn only when it is given. */
  onNewChat?: () => void
  /** The panel's heading and the name of its region. */
  title?: string
}

/*
 * A side panel next to the product. The layout places it and sets its width
 * (about 24rem beside the page, or a Sheet on phones); it fills its height and
 * the transcript scrolls inside it.
 */
export function ChatPanel({ onClose, onNewChat, title = 'Assistant', ...thread }: ChatPanelProps) {
  return (
    <section
      aria-label={title}
      className="bg-background text-foreground flex h-full min-h-0 flex-col"
    >
      <header className="border-border gap-item px-inset flex h-14 shrink-0 items-center border-b">
        <h2 className="text-foreground text-sm font-semibold">{title}</h2>
        <div className="gap-tight ms-auto flex items-center">
          {onNewChat ? (
            <Button
              aria-label="New chat"
              onClick={onNewChat}
              size="icon-sm"
              tone="muted"
              variant="ghost"
            >
              <SquarePen aria-hidden />
            </Button>
          ) : null}
          {onClose ? (
            <Button
              aria-label="Close assistant"
              onClick={onClose}
              size="icon-sm"
              tone="muted"
              variant="ghost"
            >
              <X aria-hidden />
            </Button>
          ) : null}
        </div>
      </header>
      <ChatThread {...thread} />
    </section>
  )
}
