import { describe, expect, it } from 'vitest'
import {
  answerApproval,
  applyPartEvent,
  cutParts,
  getPendingApprovals,
  hasContent,
  settleParts,
} from './parts'
import type { AgentMessage, AgentMessagePart, AgentToolState } from './types'

type PartEvent = Parameters<typeof applyPartEvent>[1]
type EventInput = PartEvent extends infer E ? (E extends unknown ? Omit<E, 'runId'> : never) : never

function fold(events: EventInput[], start: AgentMessagePart[] = []): AgentMessagePart[] {
  return events.reduce(
    (parts, event) => applyPartEvent(parts, { ...event, runId: 'run' } as PartEvent),
    start
  )
}

function message(parts: AgentMessagePart[]): AgentMessage {
  return { createdAt: '', id: 'm', parts, role: 'assistant', status: 'complete' }
}

describe('applyPartEvent', () => {
  it('keeps reasoning, text and tool calls in the order they streamed', () => {
    const parts = fold([
      { delta: 'Look up ', type: 'reasoning-delta' },
      { delta: 'the weather.', type: 'reasoning-delta' },
      { type: 'reasoning-end' },
      { delta: 'Checking.', type: 'text-delta' },
      { toolCallId: 't1', toolName: 'weather', type: 'tool-input-start' },
      { delta: '{"city":', toolCallId: 't1', type: 'tool-input-delta' },
      { delta: '"Oslo"}', toolCallId: 't1', type: 'tool-input-delta' },
      {
        input: { city: 'Oslo' },
        toolCallId: 't1',
        toolName: 'weather',
        type: 'tool-input-available',
      },
      { output: { celsius: 4 }, toolCallId: 't1', type: 'tool-output-available' },
      { delta: 'It is ', type: 'text-delta' },
      { delta: '4°C.', type: 'text-delta' },
    ])

    expect(parts).toEqual([
      { state: 'done', text: 'Look up the weather.', type: 'reasoning' },
      { text: 'Checking.', type: 'text' },
      {
        input: { city: 'Oslo' },
        output: { celsius: 4 },
        state: 'output-available',
        toolCallId: 't1',
        toolName: 'weather',
        type: 'tool',
      },
      { text: 'It is 4°C.', type: 'text' },
    ])
  })

  it('keeps the raw input text while a tool call streams', () => {
    const parts = fold([
      { toolCallId: 't1', toolName: 'search', type: 'tool-input-start' },
      { delta: '{"q":"at', toolCallId: 't1', type: 'tool-input-delta' },
    ])
    expect(parts).toEqual([
      {
        inputText: '{"q":"at',
        state: 'input-streaming',
        toolCallId: 't1',
        toolName: 'search',
        type: 'tool',
      },
    ])
  })

  it('walks a call through approval to its output or its denial', () => {
    const asked = fold([
      {
        input: { path: 'a.txt' },
        toolCallId: 't1',
        toolName: 'delete',
        type: 'tool-input-available',
      },
      { approvalId: 'ap1', toolCallId: 't1', type: 'tool-approval-request' },
    ])
    expect(asked[0]).toMatchObject({ approval: { id: 'ap1' }, state: 'approval-requested' })
    expect(getPendingApprovals(message(asked))).toHaveLength(1)

    const allowed = answerApproval(asked, 'ap1', true, undefined)
    expect(allowed[0]).toMatchObject({
      approval: { approved: true, id: 'ap1' },
      state: 'approval-responded',
    })
    expect(
      fold([{ output: 'deleted', toolCallId: 't1', type: 'tool-output-available' }], allowed)[0]
    ).toMatchObject({
      output: 'deleted',
      state: 'output-available',
    })

    const denied = answerApproval(asked, 'ap1', false, 'Keep it')
    expect(fold([{ toolCallId: 't1', type: 'tool-output-denied' }], denied)[0]).toMatchObject({
      approval: { approved: false, id: 'ap1', reason: 'Keep it' },
      state: 'output-denied',
    })
  })

  it('ignores events that would move a call backwards or name an unknown call', () => {
    const done = fold([
      { input: {}, toolCallId: 't1', toolName: 'x', type: 'tool-input-available' },
      { output: 1, toolCallId: 't1', type: 'tool-output-available' },
    ])
    const replayed = fold(
      [
        { delta: '{', toolCallId: 't1', type: 'tool-input-delta' },
        { approvalId: 'a', toolCallId: 't1', type: 'tool-approval-request' },
        { errorText: 'late', toolCallId: 't1', type: 'tool-output-error' },
        { output: 2, toolCallId: 'unknown', type: 'tool-output-available' },
      ],
      done
    )
    expect(replayed).toEqual(done)
  })

  it('adds a source once, and replaces a data part that repeats its id', () => {
    const parts = fold([
      { source: { sourceId: 's1', title: 'Docs', url: 'https://example.com' }, type: 'source' },
      { source: { sourceId: 's1', title: 'Docs', url: 'https://example.com' }, type: 'source' },
      { data: { progress: 0.2 }, id: 'job', name: 'progress', type: 'data' },
      { data: { progress: 1 }, id: 'job', name: 'progress', type: 'data' },
      { file: { mediaType: 'image/png', url: 'data:image/png;base64,AA' }, type: 'file' },
    ])
    expect(parts).toEqual([
      { sourceId: 's1', title: 'Docs', type: 'source', url: 'https://example.com' },
      { data: { progress: 1 }, id: 'job', name: 'progress', type: 'data' },
      { mediaType: 'image/png', type: 'file', url: 'data:image/png;base64,AA' },
    ])
  })
})

describe('settleParts and hasContent', () => {
  it('ends the tool calls a cut-short run left on their way, and keeps the others', () => {
    const tool = (state: AgentToolState, approved?: boolean): AgentMessagePart => ({
      ...(approved === undefined ? {} : { approval: { approved, id: 'a' } }),
      state,
      toolCallId: `${state} ${approved}`,
      toolName: 'search',
      type: 'tool',
    })
    const states = (parts: AgentMessagePart[]) =>
      cutParts(parts).map(part => (part.type === 'tool' ? part.state : part.type))
    expect(
      states([
        tool('input-streaming'),
        tool('input-available'),
        tool('approval-responded', true),
        tool('approval-responded', false),
        tool('approval-requested'),
        tool('output-available'),
      ])
    ).toEqual([
      'output-error',
      'output-error',
      'output-error',
      'output-denied',
      'approval-requested',
      'output-available',
    ])
  })

  it('marks streaming reasoning done and counts any non-text part as content', () => {
    const streaming = fold([{ delta: 'Hmm', type: 'reasoning-delta' }])
    expect(settleParts(streaming)).toEqual([{ state: 'done', text: 'Hmm', type: 'reasoning' }])
    expect(hasContent(message([]))).toBe(false)
    expect(hasContent(message([{ text: '', type: 'text' }]))).toBe(false)
    expect(hasContent(message(streaming))).toBe(true)
  })
})
