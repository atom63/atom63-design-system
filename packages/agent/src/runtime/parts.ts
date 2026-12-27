import type { AgentTransportEvent } from './transport'
import type { AgentMessage, AgentMessagePart, AgentToolPart, AgentToolState } from './types'

type PartEvent = Exclude<AgentTransportEvent, { type: 'response-start' } | { type: 'finish' }>

/** Whether `event` adds to or changes a message's parts. */
export function isPartEvent(event: AgentTransportEvent): event is PartEvent {
  return event.type !== 'response-start' && event.type !== 'finish'
}

/**
 * Folds one transport event into a message's parts. Pure: it returns a new array and leaves `parts`
 * alone. Events for a tool call the message does not hold, or that would move a call backwards
 * (an input after its output), are ignored, so a replayed or reordered event cannot undo a result.
 */
export function applyPartEvent(parts: AgentMessagePart[], event: PartEvent): AgentMessagePart[] {
  switch (event.type) {
    case 'text-delta':
      return appendDelta(parts, 'text', event.delta)
    case 'reasoning-delta':
      return appendDelta(parts, 'reasoning', event.delta)
    case 'reasoning-end':
      return parts.map(part =>
        part.type === 'reasoning' && part.state === 'streaming' ? { ...part, state: 'done' } : part
      )
    case 'tool-input-start':
      if (findTool(parts, event.toolCallId)) {
        return parts
      }
      return [
        ...parts,
        {
          inputText: '',
          state: 'input-streaming',
          toolCallId: event.toolCallId,
          toolName: event.toolName,
          type: 'tool',
        },
      ]
    case 'tool-input-delta':
      return updateTool(parts, event.toolCallId, ['input-streaming'], tool => ({
        ...tool,
        inputText: `${tool.inputText ?? ''}${event.delta}`,
      }))
    case 'tool-input-available': {
      if (!findTool(parts, event.toolCallId)) {
        return [
          ...parts,
          {
            input: event.input,
            state: 'input-available',
            toolCallId: event.toolCallId,
            toolName: event.toolName,
            type: 'tool',
          },
        ]
      }
      return updateTool(parts, event.toolCallId, ['input-streaming'], tool => ({
        ...withoutInputText(tool),
        input: event.input,
        state: 'input-available',
        toolName: event.toolName,
      }))
    }
    case 'tool-approval-request':
      return updateTool(parts, event.toolCallId, ['input-available'], tool => ({
        ...tool,
        approval: { id: event.approvalId },
        state: 'approval-requested',
      }))
    case 'tool-output-available':
      return updateTool(
        parts,
        event.toolCallId,
        ['input-available', 'approval-responded'],
        tool => ({ ...tool, output: event.output, state: 'output-available' })
      )
    case 'tool-output-error':
      return updateTool(
        parts,
        event.toolCallId,
        ['input-streaming', 'input-available', 'approval-responded'],
        tool => ({ ...withoutInputText(tool), errorText: event.errorText, state: 'output-error' })
      )
    case 'tool-output-denied':
      return updateTool(parts, event.toolCallId, ['approval-responded'], tool => ({
        ...tool,
        state: 'output-denied',
      }))
    case 'source':
      if (parts.some(part => part.type === 'source' && part.sourceId === event.source.sourceId)) {
        return parts
      }
      return [...parts, { ...event.source, type: 'source' }]
    case 'file':
      return [...parts, { ...event.file, type: 'file' }]
    case 'data': {
      const part = { data: event.data, id: event.id, name: event.name, type: 'data' as const }
      if (event.id === undefined) {
        return [...parts, part]
      }
      const index = parts.findIndex(
        entry => entry.type === 'data' && entry.name === event.name && entry.id === event.id
      )
      return index === -1 ? [...parts, part] : parts.map((entry, i) => (i === index ? part : entry))
    }
  }
}

/** Marks every streaming reasoning part done, as a run ends. */
export function settleParts(parts: AgentMessagePart[]): AgentMessagePart[] {
  return parts.some(part => part.type === 'reasoning' && part.state === 'streaming')
    ? applyPartEvent(parts, { runId: '', type: 'reasoning-end' })
    : parts
}

/**
 * Settles the parts of a run cut short: a tool call that was on its way has no result coming, so
 * it ends as an error. A call that waits for the person keeps waiting; one they denied is denied.
 */
export function cutParts(parts: AgentMessagePart[]): AgentMessagePart[] {
  return settleParts(parts).map(part => {
    if (part.type !== 'tool') return part
    switch (part.state) {
      case 'input-streaming':
      case 'input-available':
        return { ...part, errorText: 'Did not finish', state: 'output-error' }
      case 'approval-responded':
        return part.approval?.approved === false
          ? { ...part, state: 'output-denied' }
          : { ...part, errorText: 'Did not finish', state: 'output-error' }
      default:
        return part
    }
  })
}

/** Whether a message shows anything: non-empty text or any other part. */
export function hasContent(message: AgentMessage): boolean {
  return message.parts.some(part => part.type !== 'text' || part.text.length > 0)
}

/** The tool calls in `message` still waiting for the person's answer. */
export function getPendingApprovals(message: AgentMessage): AgentToolPart[] {
  return message.parts.filter(
    (part): part is AgentToolPart => part.type === 'tool' && part.state === 'approval-requested'
  )
}

/** Records the person's answer on the tool call that asked with `approvalId`. */
export function answerApproval(
  parts: AgentMessagePart[],
  approvalId: string,
  approved: boolean,
  reason: string | undefined
): AgentMessagePart[] {
  return parts.map(part =>
    part.type === 'tool' && part.state === 'approval-requested' && part.approval?.id === approvalId
      ? {
          ...part,
          approval:
            reason === undefined
              ? { approved, id: approvalId }
              : { approved, id: approvalId, reason },
          state: 'approval-responded',
        }
      : part
  )
}

function appendDelta(
  parts: AgentMessagePart[],
  type: 'text' | 'reasoning',
  delta: string
): AgentMessagePart[] {
  if (delta.length === 0) {
    return parts
  }
  const last = parts.at(-1)
  if (last?.type === 'text' && type === 'text') {
    return [...parts.slice(0, -1), { ...last, text: last.text + delta }]
  }
  if (last?.type === 'reasoning' && type === 'reasoning' && last.state === 'streaming') {
    return [...parts.slice(0, -1), { ...last, text: last.text + delta }]
  }
  return type === 'text'
    ? [...parts, { text: delta, type: 'text' }]
    : [...parts, { state: 'streaming', text: delta, type: 'reasoning' }]
}

function findTool(parts: AgentMessagePart[], toolCallId: string): AgentToolPart | undefined {
  return parts.find(
    (part): part is AgentToolPart => part.type === 'tool' && part.toolCallId === toolCallId
  )
}

function updateTool(
  parts: AgentMessagePart[],
  toolCallId: string,
  from: AgentToolState[],
  update: (tool: AgentToolPart) => AgentToolPart
): AgentMessagePart[] {
  return parts.map(part =>
    part.type === 'tool' && part.toolCallId === toolCallId && from.includes(part.state)
      ? update(part)
      : part
  )
}

function withoutInputText(tool: AgentToolPart): AgentToolPart {
  const { inputText: _inputText, ...rest } = tool
  return rest
}
