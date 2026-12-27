export type AgentMessageRole = 'user' | 'assistant' | 'system'
/** `stopped` is an answer the person cut short; it keeps the parts that had arrived, or none. */
export type AgentMessageStatus = 'complete' | 'streaming' | 'stopped' | 'error'
export type AgentRuntimeStatus = 'idle' | 'submitted' | 'streaming' | 'error' | 'disposed'

/** A run of answer text. Text that follows another kind of part starts a new text part. */
export interface AgentTextPart {
  text: string
  type: 'text'
}

/** The model's thinking before or between answers, streamed like text and shown apart from it. */
export interface AgentReasoningPart {
  state: 'streaming' | 'done'
  text: string
  type: 'reasoning'
}

/**
 * Where a tool call is in its life. A call streams its input, then either runs or asks for approval;
 * an approved call runs, a denied one ends in `output-denied`.
 */
export type AgentToolState =
  | 'input-streaming'
  | 'input-available'
  | 'approval-requested'
  | 'approval-responded'
  | 'output-available'
  | 'output-error'
  | 'output-denied'

export interface AgentToolApproval {
  /** Whether the person allowed the call. Unset while the request waits for an answer. */
  approved?: boolean
  id: string
  /** Why the person answered as they did, when they said. */
  reason?: string
}

/** One tool call, from its streamed input to its output, error or denial. */
export interface AgentToolPart {
  approval?: AgentToolApproval
  errorText?: string
  /** The parsed input, once the transport has it. */
  input?: unknown
  /** The raw input text streamed so far, before it parses. */
  inputText?: string
  output?: unknown
  state: AgentToolState
  toolCallId: string
  toolName: string
  type: 'tool'
}

/** A source the answer drew on: a web page (`url`) or a document (`mediaType`, `filename`). */
export interface AgentSourcePart {
  filename?: string
  mediaType?: string
  sourceId: string
  title?: string
  type: 'source'
  url?: string
}

/** A file attached to a message: an image, a PDF or any other media type, by URL or data URL. */
export interface AgentFilePart {
  filename?: string
  mediaType: string
  type: 'file'
  url: string
}

/**
 * Structured data the host renders its own way, such as a chart or a weather card. A part with an
 * `id` is replaced, not appended, when the transport sends that id again.
 */
export interface AgentDataPart<T = unknown> {
  data: T
  id?: string
  name: string
  type: 'data'
}

export type AgentMessagePart =
  | AgentTextPart
  | AgentReasoningPart
  | AgentToolPart
  | AgentSourcePart
  | AgentFilePart
  | AgentDataPart

export type AgentErrorCode =
  | 'network'
  | 'timeout'
  | 'rate-limited'
  | 'quota-exceeded'
  | 'unauthorized'
  | 'invalid-request'
  | 'invalid-response'
  | 'invalid-state'
  | 'unknown'

export interface AgentPublicError {
  code: AgentErrorCode
  message: string
  /** When a `rate-limited` or `quota-exceeded` limit resets, as an ISO time, when the server says. */
  resetsAt?: string
  retryable: boolean
}

export interface AgentMessage {
  createdAt: string
  error?: AgentPublicError
  id: string
  parts: AgentMessagePart[]
  role: AgentMessageRole
  status: AgentMessageStatus
}

export interface AgentRuntimeState {
  activeRunId: string | null
  draft: string
  error: AgentPublicError | null
  messages: AgentMessage[]
  status: AgentRuntimeStatus
  threadId: string
}

export interface AgentInput {
  /** Files sent with the message. They come before its text in the message's parts. */
  files?: Omit<AgentFilePart, 'type'>[]
  text: string
}

/** The person's answer to a tool call that asked for approval. */
export interface AgentApprovalResponse {
  approvalId: string
  approved: boolean
  reason?: string
}

export type AgentRunOutcome = 'completed' | 'aborted' | 'failed'

export interface AgentRunResult {
  error?: AgentPublicError
  messageId?: string
  outcome: AgentRunOutcome
  runId: string
}
