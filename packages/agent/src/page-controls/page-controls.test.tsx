import {
  Button,
  ChatApproval,
  Input,
  Label,
  Select,
  SelectItem,
  SelectContent,
  SelectTrigger,
  SelectValue,
  Switch,
} from '@atom63/ui-react'
import { cleanup, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'

import { createAgentControls, isAgentEvent } from './page-controls'

afterEach(cleanup)

const OPTIONS = [
  { label: 'Team', value: 'team' },
  { label: 'Only me', value: 'private' },
]

interface FormProps {
  onChange?: (field: string, value: unknown, byAgent: boolean) => void
  onSave?: (byAgent: boolean) => void
  refuseAgent?: boolean
}

function Form({ onChange, onSave, refuseAgent = false }: FormProps) {
  const [name, setName] = useState('Apollo')
  const [visibility, setVisibility] = useState('team')
  const [digest, setDigest] = useState(false)
  return (
    <form>
      <Label htmlFor="name">Project name</Label>
      <Input
        id="name"
        onValueChange={(next, details) => {
          onChange?.('name', next, isAgentEvent(details.event))
          setName(next)
        }}
        value={name}
      />
      <span id="visibility">Visibility</span>
      <Select
        items={OPTIONS}
        onValueChange={(next, details) => {
          onChange?.('visibility', next, isAgentEvent(details.event))
          if (refuseAgent && isAgentEvent(details.event)) details.cancel()
          else setVisibility(next ?? 'team')
        }}
        value={visibility}
      >
        <SelectTrigger aria-labelledby="visibility">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {OPTIONS.map(option => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Label htmlFor="digest">Weekly digest</Label>
      <Switch
        checked={digest}
        id="digest"
        onCheckedChange={(next, details) => {
          onChange?.('digest', next, isAgentEvent(details.event))
          setDigest(next)
        }}
      />
      <Button
        data-agent-confirm="Save for everyone"
        onClick={event => onSave?.(isAgentEvent(event.nativeEvent))}
      >
        Save changes
      </Button>
    </form>
  )
}

const controlsOf = (container: HTMLElement) => createAgentControls(() => container)

it('reads each control by its accessible name, with its value', () => {
  const { container } = render(<Form />)
  expect(controlsOf(container).read()).toEqual([
    { kind: 'input', name: 'Project name', ref: 'c1', value: 'Apollo' },
    { kind: 'select', name: 'Visibility', ref: 'c2', value: 'Team' },
    { kind: 'switch', name: 'Weekly digest', ref: 'c3', value: false },
    { approval: 'Save for everyone', kind: 'button', name: 'Save changes', ref: 'c4' },
  ])
})

it('sets a field, a closed select and a switch through their change callbacks, as the agent', async () => {
  const onChange = vi.fn()
  const { container } = render(<Form onChange={onChange} />)
  const controls = controlsOf(container)

  const results = [
    await controls.act({ action: 'set', control: 'Project name', value: 'Atlas' }),
    await controls.act({ action: 'set', control: 'Visibility', value: 'Only me' }),
    await controls.act({ action: 'set', control: 'Weekly digest', value: true }),
  ]

  expect(results.map(result => result.status)).toEqual(['done', 'done', 'done'])
  expect(onChange.mock.calls).toEqual([
    ['name', 'Atlas', true],
    ['visibility', 'private', true],
    ['digest', true, true],
  ])
  expect(controls.read().map(control => control.value)).toEqual([
    'Atlas',
    'Only me',
    true,
    undefined,
  ])
  expect(screen.queryByRole('listbox')).toBeNull()
})

it('leaves a value it already has alone', async () => {
  const onChange = vi.fn()
  const { container } = render(<Form onChange={onChange} />)
  const controls = controlsOf(container)
  for (const value of ['Team', 'Only me', 'only me']) {
    expect((await controls.act({ action: 'set', control: 'Visibility', value })).status).toBe(
      'done'
    )
  }
  expect(onChange).toHaveBeenCalledTimes(1)
})

it('names the options when a select has no such option', async () => {
  const { container } = render(<Form />)
  const controls = controlsOf(container)
  expect(await controls.act({ action: 'set', control: 'Visibility', value: 'Public' })).toEqual({
    error: '"Visibility" has no option "Public": use one of "Team", "Only me".',
    status: 'failed',
  })
  expect(controls.read()[1]?.options).toEqual(['Team', 'Only me'])
})

it('tells a change by the person from one by the agent', () => {
  const onChange = vi.fn()
  render(<Form onChange={onChange} />)
  screen.getByRole('switch').click()
  expect(onChange).toHaveBeenCalledWith('digest', true, false)
})

it('reports a change the app refused', async () => {
  const { container } = render(<Form refuseAgent />)
  const controls = controlsOf(container)
  const result = await controls.act({ action: 'set', control: 'Visibility', value: 'Only me' })
  expect(result.status).toBe('failed')
  expect(controls.read()[1]?.value).toBe('Team')
})

it('runs a guarded step only with the approval issued for it, once', async () => {
  const onSave = vi.fn()
  const { container } = render(<Form onSave={onSave} />)
  const controls = controlsOf(container)
  const step = { action: 'press', control: 'Save changes' } as const

  const asked = await controls.act(step)
  if (asked.status !== 'needs-approval') throw new Error('Expected a request for approval')
  expect(asked.message).toBe('Save for everyone')
  expect((await controls.act(step, { approvalId: 'made-up' })).status).toBe('needs-approval')
  expect(onSave).not.toHaveBeenCalled()

  const { approvalId } = asked
  expect((await controls.act(step, { approvalId })).status).toBe('done')
  expect(onSave.mock.calls).toEqual([[true]])
  expect((await controls.act(step, { approvalId })).status).toBe('needs-approval')
  expect(onSave).toHaveBeenCalledTimes(1)
})

it('does not carry an approval over to another control, sentence or value', async () => {
  const onPress = vi.fn()
  const guarded = (sentence: string) => (
    <>
      <Button data-agent-confirm={sentence} onClick={onPress}>
        Delete
      </Button>
      <Button data-agent-confirm="Delete one draft" onClick={onPress}>
        Pay
      </Button>
      <div data-agent-confirm="Change the owner">
        <Input aria-label="Owner" />
      </div>
    </>
  )
  const { container, rerender } = render(guarded('Delete one draft'))
  const controls = controlsOf(container)
  const ask = async (step: Parameters<typeof controls.act>[0]) => {
    const result = await controls.act(step)
    if (result.status !== 'needs-approval') throw new Error('Expected a request for approval')
    return { approvalId: result.approvalId }
  }

  const remove = { action: 'press', control: 'Delete' } as const
  const other = await controls.act({ action: 'press', control: 'Pay' }, await ask(remove))
  expect(other.status).toBe('needs-approval')

  const stale = await ask(remove)
  rerender(guarded('Delete all drafts'))
  expect((await controls.act(remove, stale)).status).toBe('needs-approval')
  expect(onPress).not.toHaveBeenCalled()

  const owner = { action: 'set', control: 'Owner' } as const
  const approved = await ask({ ...owner, value: 'Ann' })
  expect((await controls.act({ ...owner, value: 'Bob' }, approved)).status).toBe('needs-approval')
})

it('stays inside its region and off what the page keeps from agents', () => {
  const { container } = render(
    <>
      <Button>Outside</Button>
      <div id="region">
        <Button>Inside</Button>
        <div data-agent-hidden="">
          <Button>Recovery codes</Button>
        </div>
        <ChatApproval title="Save?" />
      </div>
    </>
  )
  const controls = createAgentControls(() => container.querySelector('#region'))
  expect(controls.read().map(control => control.name)).toEqual(['Inside'])
})

it('never reads a secret', async () => {
  const { container } = render(<Input aria-label="Password" type="password" />)
  const controls = controlsOf(container)
  const result = await controls.act({ action: 'set', control: 'Password', value: 'hunter2' })
  expect(result.status).toBe('done')
  expect(JSON.stringify([result, controls.read()])).not.toContain('hunter2')
  expect(controls.read()[0]).toMatchObject({ secret: true })
})

it('refuses what a person could not do, and says why', async () => {
  const { container } = render(
    <>
      <Button disabled>Publish</Button>
      <Button loading>Sync</Button>
      <Input aria-label="Plan" readOnly value="Free" />
      <Button>Edit</Button>
      <Button>Edit</Button>
      <Switch aria-label="Beta" />
    </>
  )
  const controls = controlsOf(container)
  const errorOf = async (step: Parameters<typeof controls.act>[0]) => {
    const result = await controls.act(step)
    return result.status === 'failed' ? result.error : result.status
  }
  expect(await errorOf({ action: 'press', control: 'Publish' })).toBe('"Publish" is disabled.')
  expect(await errorOf({ action: 'press', control: 'Sync' })).toBe('"Sync" is disabled.')
  expect(await errorOf({ action: 'set', control: 'Plan', value: 'Pro' })).toBe(
    '"Plan" is disabled.'
  )
  expect(await errorOf({ action: 'press', control: 'Edit' })).toMatch(
    /^2 controls are named "Edit"/
  )
  expect(await errorOf({ action: 'press', control: 'Gone' })).toBe('No control is named "Gone".')
  expect(await errorOf({ action: 'press', control: 'Beta' })).toBe('"Beta" is a switch: use "set".')
  expect(await errorOf({ action: 'set', control: 'Beta', value: 'on' })).toBe(
    '"Beta" takes true or false.'
  )
})

it('asks again when anything in the region changed after the person was asked', async () => {
  const onSave = vi.fn()
  const { container } = render(<Form onSave={onSave} />)
  const controls = controlsOf(container)
  const save = { action: 'press', control: 'Save changes' } as const
  const asked = await controls.act(save)
  if (asked.status !== 'needs-approval') throw new Error('Expected a request for approval')
  await controls.act({ action: 'set', control: 'Project name', value: 'Something else' })
  expect((await controls.act(save, asked)).status).toBe('needs-approval')
  expect(onSave).not.toHaveBeenCalled()
})

it('asks again when the button now stands for something else', async () => {
  const onPress = vi.fn()
  const row = (name: string) => (
    <Button data-agent-confirm="Delete this project" onClick={onPress}>
      Delete {name}
    </Button>
  )
  const { container, rerender } = render(row('Alpha'))
  const controls = controlsOf(container)
  const ref = controls.read()[0]?.ref ?? ''
  const asked = await controls.act({ action: 'press', control: ref })
  if (asked.status !== 'needs-approval') throw new Error('Expected a request for approval')
  rerender(row('Beta'))
  expect((await controls.act({ action: 'press', control: ref }, asked)).status).toBe(
    'needs-approval'
  )
  expect(onPress).not.toHaveBeenCalled()
})

it('keeps a guard with no sentence, and shows the value a guarded set would write', async () => {
  const { container } = render(
    <>
      <Button data-agent-confirm="">Pay</Button>
      <div data-agent-confirm="Change the owner">
        <Button data-agent-confirm="">Clear</Button>
        <Input aria-label="Owner" />
      </div>
    </>
  )
  const controls = controlsOf(container)
  const messageOf = async (step: Parameters<typeof controls.act>[0]) => {
    const result = await controls.act(step)
    return result.status === 'needs-approval' ? result.message : result.status
  }
  expect(await messageOf({ action: 'press', control: 'Pay' })).toBe('Use “Pay”')
  expect(await messageOf({ action: 'press', control: 'Clear' })).toBe('Change the owner')
  expect(await messageOf({ action: 'set', control: 'Owner', value: 'Bob' })).toBe(
    'Change the owner (Owner: Bob)'
  )
})

it('offers only the options a person could choose, and reads a placeholder as no value', async () => {
  const onChange = vi.fn()
  const { container } = render(
    <Select onValueChange={onChange}>
      <SelectTrigger aria-label="Role">
        <SelectValue placeholder="Choose one" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="Member">Member</SelectItem>
        <SelectItem disabled value="Owner">
          Owner
        </SelectItem>
      </SelectContent>
    </Select>
  )
  const controls = controlsOf(container)
  expect(controls.read()[0]?.value).toBe('')
  for (const value of ['Owner', 'Choose one']) {
    expect(await controls.act({ action: 'set', control: 'Role', value })).toEqual({
      error: `"Role" has no option "${value}": use one of "Member".`,
      status: 'failed',
    })
  }
  expect(onChange).not.toHaveBeenCalled()
  expect((await controls.act({ action: 'set', control: 'Role', value: 'Member' })).status).toBe(
    'done'
  )
})

it('refuses text a field cannot hold, without emptying the field', async () => {
  const { container } = render(
    <>
      <Input aria-label="Seats" defaultValue="5" type="number" />
      <Input aria-label="Code" defaultValue="ab" maxLength={3} />
    </>
  )
  const controls = controlsOf(container)
  for (const [control, value] of [
    ['Seats', 'many'],
    ['Code', 'abcdef'],
  ] as const) {
    expect((await controls.act({ action: 'set', control, value })).status).toBe('failed')
  }
  expect(controls.read().map(control => control.value)).toEqual(['5', 'ab'])
})

it('keeps a password secret after the page shows it', () => {
  const field = (type: string) => <Input aria-label="Key" defaultValue="hunter2" type={type} />
  const { container, rerender } = render(field('password'))
  const controls = controlsOf(container)
  controls.read()
  rerender(field('text'))
  expect(JSON.stringify(controls.read())).not.toContain('hunter2')
})

it('marks the submit its press causes as the agent’s', async () => {
  const byAgent = vi.fn()
  const { container } = render(
    <form
      onSubmit={event => {
        event.preventDefault()
        byAgent(isAgentEvent(event.nativeEvent))
      }}
    >
      <Button type="submit">Send</Button>
    </form>
  )
  await controlsOf(container).act({ action: 'press', control: 'Send' })
  expect(byAgent.mock.calls).toEqual([[true]])
})

it('reads what describes a control, so an agent knows what a switch does', () => {
  const { container } = render(
    <>
      <Switch aria-describedby="why" aria-label="Show drafts" />
      <span id="why">Teammates see work before it is published.</span>
    </>
  )
  expect(controlsOf(container).read()[0]).toMatchObject({
    description: 'Teammates see work before it is published.',
    name: 'Show drafts',
  })
})

const nameField = <Input aria-label="Name" defaultValue="Apollo" />
const rename = { action: 'set', control: 'Name', value: 'Atlas' } as const

it('holds a step for `onStep` until the host has shown where the agent is', async () => {
  const { container } = render(nameField)
  let show = () => {}
  const onStep = vi.fn(() => new Promise<void>(resolve => (show = resolve)))
  const controls = createAgentControls(() => container, { onStep })
  const act = controls.act(rename)
  expect(onStep).toHaveBeenCalledWith(rename, screen.getByRole('textbox'))
  expect(controls.read()[0]?.value).toBe('Apollo')
  show()
  expect((await act).status).toBe('done')
  expect(controls.read()[0]?.value).toBe('Atlas')
})

it('changes a select straight after `onStep`, with no gap for the person to act in', async () => {
  const { container } = render(<Form onChange={() => {}} onSave={() => {}} />)
  const controls = createAgentControls(() => container, {
    onStep: () => {
      expect(document.querySelectorAll('[role="option"]').length).toBeGreaterThan(0)
    },
  })
  const result = await controls.act({ action: 'set', control: 'Visibility', value: 'Only me' })
  expect(result.status).toBe('done')
})

it('leaves a step undone when the person took over, or the control went away', async () => {
  const { container, rerender } = render(nameField)
  const controls = createAgentControls(() => container, { onStep: () => false })
  expect((await controls.act(rename)).status).toBe('failed')
  expect(controls.read()[0]?.value).toBe('Apollo')

  const gone = await createAgentControls(() => container, {
    onStep: () => rerender(<p>Closed</p>),
  }).act(rename)
  expect(gone).toMatchObject({ error: expect.stringContaining('no longer') as string })
})
