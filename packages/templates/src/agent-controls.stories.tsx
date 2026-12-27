import { createAgentRuntime, getMessageText } from '@atom63/agent'
import type { AgentTransport } from '@atom63/agent'
import { createAgentControls, isAgentEvent } from '@atom63/agent/page-controls'
import type { AgentControls, AgentControlStep } from '@atom63/agent/page-controls'
import { useOwnedAgentRuntime } from '@atom63/agent/react'
import {
  AgentRegion,
  Button,
  ChatStatus,
  Input,
  Select,
  SelectItem,
  SelectContent,
  SelectTrigger,
  SelectValue,
  Switch,
} from '@atom63/ui-react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Hand } from 'lucide-react'
import { useRef, useState, useSyncExternalStore } from 'react'

import { pageParameters, phoneGlobals } from './story-matrix'
import { SettingsRow, SettingsSection } from './blocks/settings-section/settings-section'
import { ChatPanel } from './blocks/chat-panel/chat-panel'

/*
 * An assistant that operates the settings form beside it through
 * `@atom63/agent/page-controls`. No model runs. The replies and the choice of steps
 * are scripted below; every step is a real call that reads or changes the
 * form's own controls, and saving waits for the person. A marker goes to each
 * control before it changes; press or type in the form, and the assistant stops.
 */

const visibilities = [
  { label: 'Everyone on the team', value: 'team' },
  { label: 'Only me', value: 'private' },
]

const saved = { digest: false, drafts: true, name: 'Apollo', visibility: 'team' }
type Settings = typeof saved
type Field = keyof Settings

/* What a model would work out from the request and the controls it read. */
function planSteps(request: string): AgentControlStep[] {
  const steps: AgentControlStep[] = []
  const set = (control: string, value: string | boolean) =>
    steps.push({ action: 'set', control, value })
  const name = /(?:rename|call) (?:it|the project)(?: to)? ["“]?([\w-]+)/i.exec(request)?.[1]
  if (name) set('Project name', name)
  if (/\b(private|only me)\b/i.test(request)) set('Visibility', 'Only me')
  else if (/\bpublic\b/i.test(request)) set('Visibility', 'Public')
  else if (/\beveryone|\bteam\b/i.test(request)) set('Visibility', 'Everyone on the team')
  const off = /\b(stop|off|disable|no more)\b/i.test(request)
  if (/\bdigest\b/i.test(request)) set('Weekly digest', !off)
  if (/\bsave\b/i.test(request)) steps.push({ action: 'press', control: 'Save changes' })
  return steps
}

const pause = (ms = 450) => new Promise(resolve => setTimeout(resolve, ms))

/* Runs the plan through the controls and reports each step as a tool call. A
   guarded step ends the run with a request; the answer starts the next one. */
function scriptedTransport(
  controls: AgentControls,
  isPersons: (control: string) => boolean
): AgentTransport {
  return {
    async *stream({ continuesMessageId, messages, runId }, { signal }) {
      const last = messages.at(-1)
      yield { runId, type: 'response-start' }

      if (continuesMessageId) {
        const call = last?.parts.filter(part => part.type === 'tool').at(-1)
        if (call?.type !== 'tool' || !call.approval) return
        const { toolCallId } = call
        let reply = 'Okay, I left it unsaved.'
        if (call.approval.approved) {
          const { step } = call.input as { step: AgentControlStep }
          const result = await controls.act(step, { approvalId: call.approval.id })
          if (result.status === 'done') {
            yield { output: result.control, runId, toolCallId, type: 'tool-output-available' }
            reply = 'Saved.'
          } else {
            const errorText =
              result.status === 'failed' ? result.error : 'The page changed. Ask again.'
            yield { errorText, runId, toolCallId, type: 'tool-output-error' }
            reply = errorText
          }
        } else {
          yield { runId, toolCallId, type: 'tool-output-denied' }
        }
        yield { delta: reply, runId, type: 'text-delta' }
        yield { runId, type: 'finish' }
        return
      }

      const read = `${runId}-read`
      yield { runId, toolCallId: read, toolName: 'readControls', type: 'tool-input-start' }
      await pause()
      if (signal.aborted) return
      yield {
        input: {},
        runId,
        toolCallId: read,
        toolName: 'readControls',
        type: 'tool-input-available',
      }
      yield { output: controls.read(), runId, toolCallId: read, type: 'tool-output-available' }

      // What the person changed themselves stays as they left it.
      const steps = planSteps(last?.content ?? '').filter(step => !isPersons(step.control))
      let reply =
        steps.length > 0
          ? 'Done. Nothing is saved yet.'
          : 'This demo is scripted. Try “Rename it to Atlas and save”, or ask for the digest or the visibility.'
      for (const [index, step] of steps.entries()) {
        const toolCallId = `${runId}-${index}`
        yield { runId, toolCallId, toolName: 'operateControl', type: 'tool-input-start' }
        await pause()
        if (signal.aborted) return
        const result = await controls.act(step)
        const message = result.status === 'needs-approval' ? result.message : undefined
        yield {
          input: { message, step },
          runId,
          toolCallId,
          toolName: 'operateControl',
          type: 'tool-input-available',
        }
        if (result.status === 'needs-approval') {
          yield { approvalId: result.approvalId, runId, toolCallId, type: 'tool-approval-request' }
          yield { runId, type: 'finish' }
          return
        }
        if (result.status === 'failed') {
          yield { errorText: result.error, runId, toolCallId, type: 'tool-output-error' }
          reply = 'I couldn’t do that, so I stopped there.'
          break
        }
        yield { output: result.control, runId, toolCallId, type: 'tool-output-available' }
      }
      await pause()
      if (signal.aborted) return
      yield { delta: reply, runId, type: 'text-delta' }
      yield { runId, type: 'finish' }
    },
  }
}

function toolLabel({ input, toolName }: { input?: unknown; toolName: string }): string {
  if (toolName === 'readControls') return 'Read the settings'
  const call = input as { message?: string; step: AgentControlStep } | undefined
  if (!call) return 'Working on the settings'
  if (call.message) return call.message
  const { step } = call
  if (step.action === 'press') return `Pressed ${step.control}`
  const value = typeof step.value === 'boolean' ? (step.value ? 'on' : 'off') : `“${step.value}”`
  return `Set ${step.control} to ${value}`
}

const controlNames: Record<Field, string> = {
  digest: 'Weekly digest',
  drafts: 'Show drafts',
  name: 'Project name',
  visibility: 'Visibility',
}

function ProjectSettings({ onPersonChange }: { onPersonChange: (control: string) => void }) {
  const [settings, setSettings] = useState<Settings>(saved)
  const [byAgent, setByAgent] = useState<readonly Field[]>([])
  const [status, setStatus] = useState('')

  function change<F extends Field>(field: F, value: Settings[F], event: Event) {
    setSettings(current => ({ ...current, [field]: value }))
    setByAgent(current => [
      ...current.filter(entry => entry !== field),
      ...(isAgentEvent(event) ? [field] : []),
    ])
    setStatus('Unsaved changes')
    if (!isAgentEvent(event)) onPersonChange(controlNames[field])
  }
  const describe = (field: Field, text: string) =>
    byAgent.includes(field) ? 'Changed by the assistant' : text

  return (
    <div className="gap-group flex flex-col">
      <SettingsSection compact title="Project settings">
        <SettingsRow
          description={describe('name', 'Shown in the sidebar and in links.')}
          label="Project name"
        >
          {({ controlId, descriptionId }) => (
            <Input
              aria-describedby={descriptionId}
              id={controlId}
              onValueChange={(next, details) => change('name', next, details.event)}
              value={settings.name}
            />
          )}
        </SettingsRow>
        <SettingsRow
          description={describe('visibility', 'Who can open the project.')}
          label="Visibility"
        >
          {({ descriptionId, labelId }) => (
            <Select
              items={visibilities}
              onValueChange={(next, details) =>
                change('visibility', next ?? saved.visibility, details.event)
              }
              value={settings.visibility}
            >
              <SelectTrigger aria-describedby={descriptionId} aria-labelledby={labelId}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {visibilities.map(item => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </SettingsRow>
        <SettingsRow
          description={describe('digest', 'A summary by email every Monday.')}
          label="Weekly digest"
        >
          {({ controlId, descriptionId, labelId }) => (
            <Switch
              aria-describedby={descriptionId}
              aria-labelledby={labelId}
              checked={settings.digest}
              id={controlId}
              onCheckedChange={(next, details) => change('digest', next, details.event)}
            />
          )}
        </SettingsRow>
        <SettingsRow
          description={describe('drafts', 'Teammates see work before it is published.')}
          label="Show drafts"
        >
          {({ controlId, descriptionId, labelId }) => (
            <Switch
              aria-describedby={descriptionId}
              aria-labelledby={labelId}
              checked={settings.drafts}
              id={controlId}
              onCheckedChange={(next, details) => change('drafts', next, details.event)}
            />
          )}
        </SettingsRow>
      </SettingsSection>
      <div className="gap-item flex items-center justify-end">
        <span aria-live="polite" className="text-muted-foreground text-sm">
          {status}
        </span>
        <Button
          data-agent-confirm="Save the changes for everyone on the project"
          onClick={() => {
            setByAgent([])
            setStatus('Saved')
          }}
        >
          Save changes
        </Button>
      </div>
    </div>
  )
}

function AgentControlsDemo() {
  const form = useRef<HTMLDivElement>(null)
  const [target, setTarget] = useState<Element | null>(null)
  const [tookOver, setTookOver] = useState(false)
  /* The controls the person changed since they last asked for something. */
  const persons = useRef(new Set<string>())
  const runtime = useOwnedAgentRuntime(() => {
    const transport = scriptedTransport(
      createAgentControls(() => form.current, {
        onStep: async (_, element) => {
          element.scrollIntoView({ block: 'nearest' })
          setTarget(element)
          await pause()
          return runtime.getState().status !== 'idle'
        },
      }),
      control => persons.current.has(control)
    )
    return createAgentRuntime({
      getSystemPrompt: () => 'You are a demo.',
      transport: {
        stream(request, context) {
          // The last run's control is not where this one is.
          setTarget(null)
          return transport.stream(request, context)
        },
      },
    })
  })
  const state = useSyncExternalStore(runtime.subscribe, runtime.getState)
  const working = state.status === 'submitted' || state.status === 'streaming'
  const last = state.messages.at(-1)
  return (
    <div className="bg-background text-foreground @container">
      <div className="flex flex-col @3xl:h-dvh @3xl:flex-row">
        <main className="p-section min-w-0 flex-1 overflow-y-auto">
          <AgentRegion
            onTakeOver={
              working
                ? () => {
                    runtime.stop()
                    setTookOver(true)
                  }
                : undefined
            }
            ref={form}
            className="outline-none"
            tabIndex={-1}
            target={working ? target : null}
          >
            <ProjectSettings onPersonChange={control => persons.current.add(control)} />
          </AgentRegion>
        </main>
        <div className="border-border h-[32rem] w-full border-t @3xl:h-auto @3xl:max-w-sm @3xl:border-s @3xl:border-t-0">
          <ChatPanel
            disclaimer="A scripted demo: no model runs, but every change is real."
            greeting="What should I change?"
            messages={state.messages.flatMap(message =>
              message.role === 'system'
                ? []
                : [
                    {
                      from: message.role,
                      id: message.id,
                      parts: message.parts,
                      stopped: message.status === 'stopped' && !(tookOver && message === last),
                      streaming: message.status === 'streaming',
                      text: getMessageText(message),
                    },
                  ]
            )}
            onApproval={(approvalId, approved) =>
              void runtime.respondToApproval({ approvalId, approved })
            }
            notice={
              tookOver && last ? (
                <ChatStatus
                  action={
                    <Button
                      onClick={() => {
                        // This button leaves with the notice, so focus goes to the form.
                        form.current?.focus()
                        setTookOver(false)
                        void runtime.retry(last.id)
                      }}
                      size="sm"
                      variant="outline"
                    >
                      Let it go on
                    </Button>
                  }
                  icon={<Hand />}
                  status="stopped"
                >
                  You took over
                </ChatStatus>
              ) : undefined
            }
            onNewChat={() => {
              setTookOver(false)
              runtime.clear()
            }}
            onSend={text => {
              persons.current.clear()
              setTookOver(false)
              void runtime.send({ text })
            }}
            onStop={() => runtime.stop()}
            status={
              state.status === 'submitted' || state.status === 'streaming' ? state.status : 'idle'
            }
            suggestions={[
              'Rename it to Atlas and save',
              'Make it private and send me the weekly digest',
              'Make it public',
            ]}
            toolLabel={toolLabel}
          />
        </div>
      </div>
    </div>
  )
}

const meta = {
  title: 'Templates/Blocks/Chat panel/Agent controls',
  component: AgentControlsDemo,
  parameters: pageParameters,
  // The chat panel's own stories hold its look; these check what the assistant does.
  tags: ['no-visual'],
} satisfies Meta<typeof AgentControlsDemo>

export default meta

type Story = StoryObj<typeof meta>

async function until<T>(read: () => T | null | undefined | false, what: string): Promise<T> {
  for (let wait = 0; wait < 100; wait += 1) {
    const found = read()
    if (found) return found
    await pause(50)
  }
  throw new Error(`Timed out: ${what}`)
}

const buttonNamed = (canvas: HTMLElement, name: string) =>
  [...canvas.querySelectorAll('button')].find(button => button.textContent?.trim() === name)

export const Desktop: Story = {}

export const Phone: Story = { globals: phoneGlobals }

/* The assistant changes the field, then waits: nothing is saved until the person allows it. */
export const AsksBeforeSaving: Story = {
  play: async ({ canvasElement }) => {
    buttonNamed(canvasElement, 'Rename it to Atlas and save')?.click()
    const allow = await until(() => buttonNamed(canvasElement, 'Allow'), 'the approval request')
    const field = canvasElement.querySelector<HTMLInputElement>('main input[data-slot="input"]')
    if (field?.value !== 'Atlas') throw new Error('The assistant did not rename the project')
    const form = canvasElement.querySelector('main')
    if (!form?.textContent?.includes('Changed by the assistant'))
      throw new Error('The form does not say who changed the name')
    if (!form.textContent.includes('Unsaved changes')) throw new Error('It saved without asking')
    allow.click()
    await until(() => form.textContent?.match(/Saved(?! changes)/), 'the save')
  },
}

/* A closed select and a switch change without opening a popup or moving focus. */
export const ChangesSeveral: Story = {
  play: async ({ canvasElement }) => {
    buttonNamed(canvasElement, 'Make it private and send me the weekly digest')?.click()
    await until(() => canvasElement.textContent?.includes('Nothing is saved yet'), 'the reply')
    const trigger = canvasElement.querySelector('[data-slot="select-trigger"]')
    if (!trigger?.textContent?.includes('Only me')) throw new Error('Visibility did not change')
    if (trigger.getAttribute('aria-expanded') === 'true') throw new Error('The popup opened')
    if (canvasElement.querySelector('[role="switch"]')?.getAttribute('aria-checked') !== 'true')
      throw new Error('The digest is still off')
  },
}
