import type {
  AgentDataPart,
  AgentFilePart,
  AgentMessagePart,
  AgentPublicError,
  AgentSourcePart,
} from './types'

export interface AgentTransportMessage {
  /** The message's text parts joined, for transports that send text only. */
  content: string
  /** Every part of the message: tool calls with their approvals, files, sources and data. */
  parts: AgentMessagePart[]
  role: 'user' | 'assistant' | 'system'
}

export interface AgentRunRequest {
  /**
   * Set when the run continues an assistant message after the person answered its approval
   * requests. That message is the last entry of `messages`, and the run appends to it.
   */
  continuesMessageId?: string
  messages: AgentTransportMessage[]
  runId: string
  threadId: string
}

type RunEvent<T> = T & { runId: string }

export type AgentTransportEvent =
  | RunEvent<{ type: 'response-start' }>
  | RunEvent<{ delta: string; type: 'text-delta' }>
  | RunEvent<{ delta: string; type: 'reasoning-delta' }>
  | RunEvent<{ type: 'reasoning-end' }>
  | RunEvent<{ toolCallId: string; toolName: string; type: 'tool-input-start' }>
  | RunEvent<{ delta: string; toolCallId: string; type: 'tool-input-delta' }>
  | RunEvent<{ input: unknown; toolCallId: string; toolName: string; type: 'tool-input-available' }>
  | RunEvent<{ approvalId: string; toolCallId: string; type: 'tool-approval-request' }>
  | RunEvent<{ output: unknown; toolCallId: string; type: 'tool-output-available' }>
  | RunEvent<{ errorText: string; toolCallId: string; type: 'tool-output-error' }>
  | RunEvent<{ toolCallId: string; type: 'tool-output-denied' }>
  | RunEvent<{ source: Omit<AgentSourcePart, 'type'>; type: 'source' }>
  | RunEvent<{ file: Omit<AgentFilePart, 'type'>; type: 'file' }>
  | RunEvent<Omit<AgentDataPart, 'type'> & { type: 'data' }>
  | RunEvent<{ type: 'finish' }>

export interface AgentTransport {
  stream(
    request: AgentRunRequest,
    context: { signal: AbortSignal }
  ): AsyncIterable<AgentTransportEvent>
}

export class AgentTransportError extends Error {
  readonly publicError: AgentPublicError

  constructor(publicError: AgentPublicError, options?: ErrorOptions) {
    super(publicError.message, options)
    this.name = 'AgentTransportError'
    this.publicError = publicError
  }
}
