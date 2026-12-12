// Runs every transition the component specs in packages/design write down (ADR 0010 Phase 5)
// against the React renderer: the input, in each state it applies in, ends in the state, the
// event and the focus the spec names; in each state that blocks it, nothing happens.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { act, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../components/accordion'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../components/alert-dialog'
import { Button } from '../components/button'
import { Input } from '../components/input'
import { Dialog, DialogClose, DialogPopup, DialogTitle, DialogTrigger } from '../components/dialog'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/dropdown-menu'
import { Radio, RadioGroup } from '../components/radio'
import { SegmentedControl } from '../components/segmented-control'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/select'
import { Slider } from '../components/slider'
import { Switch } from '../components/switch'
import { Tabs, TabsList, TabsPanel, TabsTab } from '../components/tabs'
import { Textarea } from '../components/textarea'
import { Toggle } from '../components/toggle'
import { ToggleGroup, ToggleGroupItem } from '../components/toggle-group'

// Every browser reads focus()'s preventScroll option, and Base UI returns focus after an outside
// press only where it does; jsdom ignores the option, so read it here as a browser would.
const nativeFocus = HTMLElement.prototype.focus
HTMLElement.prototype.focus = function focus(options?: FocusOptions) {
  void options?.preventScroll
  nativeFocus.call(this, options)
}

type Input = { key: string; part?: string } | { text: string; part?: string } | { press: string }
type Emit = 'action' | 'open-change' | 'value-change'
type Transition = {
  on: Input
  from?: string[]
  blockedBy?: string[]
  to?: string
  emits?: Emit
  focus?: 'origin' | 'first-focusable' | 'stays' | { part: string }
}
type Spec = { behavior: Record<string, { transitions?: Transition[] }> }

/** A component rendered in one state, with a way to find its parts and read its state back. */
interface Rendered {
  /** Reports what the component emits, of every kind `channels` does not take. */
  emitted: ReturnType<typeof vi.fn>
  /** Reports one kind of event apart, where one input causes two (an action closes its menu). */
  channels?: Partial<Record<Emit, ReturnType<typeof vi.fn>>>
  part: (name: string) => HTMLElement
  state: () => string
  /** The control that opened it, where focus returns. */
  origin?: () => HTMLElement
  /** The element focus moves into, for `focus: "first-focusable"`. */
  container?: () => HTMLElement
  /** Where focus is before the input, for `focus: "stays"`. */
  focused?: () => HTMLElement
}
type Fixture = (state: string, user: ReturnType<typeof userEvent.setup>) => Promise<Rendered>

const lookUp =
  (parts: Record<string, () => HTMLElement>, component: string) =>
  (name: string): HTMLElement => {
    const find = parts[name]
    if (!find) throw new Error(`the ${component} fixture has no part "${name}"`)
    return find()
  }

const queryPart = (selector: string): HTMLElement => {
  const element = document.querySelector<HTMLElement>(selector)
  if (!element) throw new Error(`nothing matches ${selector}`)
  return element
}

/** Lets the component finish what an input started: Base UI menus open a frame after the press. */
const settle = () =>
  act(() => new Promise<void>(resolve => requestAnimationFrame(() => setTimeout(resolve, 0))))

/** A control with a value of its own (Switch, Toggle): on or off, or disabled while off. */
const twoValued =
  (
    role: 'switch' | 'button',
    draw: (props: {
      disabled: boolean
      on: boolean
      emitted: ReturnType<typeof vi.fn>
    }) => ReactElement
  ) =>
  async (state: string): Promise<Rendered> => {
    const emitted = vi.fn()
    render(draw({ disabled: state === 'disabled', on: state === 'on', emitted }))
    const root = screen.getByRole(role)
    act(() => root.focus())
    return {
      emitted,
      part: () => root,
      state: () => {
        if (state === 'disabled') return 'disabled'
        return root.getAttribute('aria-checked') === 'true' ||
          root.getAttribute('aria-pressed') === 'true'
          ? 'on'
          : 'off'
      },
      focused: () => root,
    }
  }

const fixtures: Record<string, Fixture> = {
  accordion: async state => {
    const emitted = vi.fn()
    render(
      <Accordion defaultValue={state === 'open' ? ['a'] : []} onValueChange={emitted}>
        <AccordionItem disabled={state === 'disabled'} value="a">
          <AccordionTrigger>Shipping</AccordionTrigger>
          <AccordionContent>Ships in two days.</AccordionContent>
        </AccordionItem>
      </Accordion>
    )
    const trigger = screen.getByRole('button', { name: 'Shipping' })
    act(() => trigger.focus())
    return {
      emitted,
      part: lookUp({ trigger: () => trigger }, 'accordion'),
      state: () => {
        if (state === 'disabled') return 'disabled'
        return trigger.getAttribute('aria-expanded') === 'true' ? 'open' : 'closed'
      },
      focused: () => trigger,
    }
  },
  'alert-dialog': async (state, user) => {
    const emitted = vi.fn()
    const actions = vi.fn()
    render(
      <AlertDialog onOpenChange={emitted}>
        <AlertDialogTrigger>Delete file</AlertDialogTrigger>
        <AlertDialogPopup>
          <AlertDialogTitle>Delete this file?</AlertDialogTitle>
          <AlertDialogCancel>Keep</AlertDialogCancel>
          <AlertDialogAction onClick={actions}>Delete</AlertDialogAction>
        </AlertDialogPopup>
      </AlertDialog>
    )
    const trigger = screen.getByRole('button', { name: 'Delete file' })
    if (state === 'open') {
      await user.click(trigger)
      emitted.mockClear()
    }
    return {
      emitted,
      channels: { action: actions },
      part: lookUp(
        {
          trigger: () => trigger,
          cancel: () => screen.getByRole('button', { name: 'Keep' }),
          action: () => screen.getByRole('button', { name: 'Delete' }),
          backdrop: () => queryPart('[data-slot="alert-dialog-backdrop"]'),
        },
        'alert dialog'
      ),
      state: () => (screen.queryByRole('alertdialog') ? 'open' : 'closed'),
      origin: () => trigger,
      container: () => screen.getByRole('alertdialog'),
    }
  },
  button: async state => {
    const emitted = vi.fn()
    render(
      <Button disabled={state === 'disabled'} loading={state === 'loading'} onClick={emitted}>
        Save
      </Button>
    )
    const root = screen.getByRole('button')
    act(() => root.focus())
    return {
      emitted,
      part: () => root,
      state: () => (root.hasAttribute('data-loading') ? 'loading' : state),
      focused: () => root,
    }
  },
  dialog: async (state, user) => {
    const emitted = vi.fn()
    render(
      <Dialog onOpenChange={emitted}>
        <DialogTrigger>Open settings</DialogTrigger>
        <DialogPopup>
          <DialogTitle>Settings</DialogTitle>
          <DialogClose>Done</DialogClose>
        </DialogPopup>
      </Dialog>
    )
    const trigger = screen.getByRole('button', { name: 'Open settings' })
    if (state === 'open') {
      await user.click(trigger)
      emitted.mockClear()
    }
    const parts: Record<string, () => HTMLElement> = {
      trigger: () => trigger,
      close: () => screen.getByRole('button', { name: 'Done' }),
      backdrop: () => {
        const backdrop = document.querySelector<HTMLElement>('.a63-Dialog-backdrop')
        if (!backdrop) throw new Error('the dialog has no backdrop')
        return backdrop
      },
    }
    return {
      emitted,
      part: name => {
        const find = parts[name]
        if (!find) throw new Error(`the dialog fixture has no part "${name}"`)
        return find()
      },
      state: () => (screen.queryByRole('dialog') ? 'open' : 'closed'),
      origin: () => trigger,
      container: () => screen.getByRole('dialog'),
    }
  },
}

/** The base state of a component: the one its precedence lists last. */
fixtures.switch = twoValued('switch', ({ disabled, on, emitted }) => (
  <Switch aria-label="Wi-Fi" defaultChecked={on} disabled={disabled} onCheckedChange={emitted} />
))
fixtures.toggle = twoValued('button', ({ disabled, on, emitted }) => (
  <Toggle aria-label="Bold" defaultPressed={on} disabled={disabled} onPressedChange={emitted}>
    B
  </Toggle>
))
fixtures.tabs = async state => {
  const emitted = vi.fn()
  render(
    <Tabs defaultValue="general" onValueChange={emitted}>
      <TabsList>
        <TabsTab value="general">General</TabsTab>
        <TabsTab disabled={state === 'disabled'} value="privacy">
          Privacy
        </TabsTab>
      </TabsList>
      <TabsPanel value="general">General settings</TabsPanel>
      <TabsPanel value="privacy">Privacy settings</TabsPanel>
    </Tabs>
  )
  const first = screen.getByRole('tab', { name: 'General' })
  const tab = screen.getByRole('tab', { name: 'Privacy' })
  return {
    emitted,
    // The tab the input aims at is the unselected one; the list takes focus on the selected one.
    part: lookUp({ tab: () => tab, list: () => first }, 'tabs'),
    state: () => {
      if (state === 'disabled') return 'disabled'
      return tab.getAttribute('aria-selected') === 'true' ? 'selected' : 'rest'
    },
  }
}

/**
 * A single-choice group (Radio, SegmentedControl) of two options. The input aims at the second;
 * the group's arrow key starts on the first, where focus enters the group.
 */
const singleChoice =
  (
    [base, on]: [string, string],
    names: { option: string; group: string },
    draw: (props: {
      disabled: boolean
      value: string
      emitted: ReturnType<typeof vi.fn>
    }) => ReactElement
  ) =>
  async (state: string): Promise<Rendered> => {
    const emitted = vi.fn()
    render(draw({ disabled: state === 'disabled', value: state === on ? 'b' : 'a', emitted }))
    const [first, second] = screen.getAllByRole('radio')
    if (!first || !second) throw new Error('the group renders fewer than two options')
    return {
      emitted,
      part: lookUp({ [names.option]: () => second, [names.group]: () => first }, 'single-choice'),
      state: () => {
        if (state === 'disabled') return 'disabled'
        return second.getAttribute('aria-checked') === 'true' ? on : base
      },
    }
  }

fixtures.radio = singleChoice(
  ['unchecked', 'checked'],
  { option: 'root', group: 'group' },
  ({ disabled, value, emitted }) => (
    <RadioGroup aria-label="Size" defaultValue={value} onValueChange={emitted}>
      <Radio aria-label="Small" value="a" />
      <Radio aria-label="Large" disabled={disabled} value="b" />
    </RadioGroup>
  )
)
fixtures['segmented-control'] = singleChoice(
  ['rest', 'selected'],
  { option: 'item', group: 'root' },
  ({ disabled, value, emitted }) => (
    <SegmentedControl
      aria-label="View"
      defaultValue={value}
      items={[
        { label: 'List', value: 'a' },
        { disabled, label: 'Grid', value: 'b' },
      ]}
      onValueChange={emitted}
    />
  )
)
fixtures.slider = async state => {
  const emitted = vi.fn()
  render(
    <Slider
      defaultValue={40}
      disabled={state === 'disabled'}
      getThumbAriaLabel={() => 'Volume'}
      onValueChange={emitted}
      step={10}
    />
  )
  const thumb = screen.getByRole('slider')
  return {
    emitted,
    part: lookUp({ thumb: () => thumb }, 'slider'),
    // A key changes the value, not the state; the emitted value change is what the input does.
    state: () => state,
  }
}
fixtures.select = async (state, user) => {
  const emitted = vi.fn()
  const values = vi.fn()
  render(
    <>
      <Select
        defaultValue="apple"
        disabled={state === 'disabled'}
        onOpenChange={emitted}
        onValueChange={values}
      >
        <SelectTrigger aria-label="Fruit">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem disabled={state === 'disabled-item'} value="pear">
            Pear
          </SelectItem>
        </SelectContent>
      </Select>
      <Button>Elsewhere</Button>
    </>
  )
  const trigger = screen.getByRole('combobox')
  const open = state === 'open' || state === 'disabled-item'
  if (open) {
    await user.click(trigger)
    await settle()
    emitted.mockClear()
  } else act(() => trigger.focus())
  return {
    emitted,
    channels: { 'value-change': values },
    part: lookUp(
      {
        root: () => trigger,
        item: () => screen.getByRole('option', { name: 'Pear' }),
        outside: () => screen.getByRole('button', { name: 'Elsewhere', hidden: true }),
      },
      'select'
    ),
    state: () => {
      if (state === 'disabled') return 'disabled'
      if (trigger.getAttribute('aria-expanded') !== 'true') return 'closed'
      return state === 'disabled-item' ? state : 'open'
    },
    origin: () => trigger,
    container: () => screen.getByRole('listbox'),
  }
}
fixtures['dropdown-menu'] = async (state, user) => {
  const emitted = vi.fn()
  const actions = vi.fn()
  const values = vi.fn()
  render(
    <>
      <DropdownMenu onOpenChange={emitted}>
        <DropdownMenuTrigger>File</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem disabled={state === 'disabled'} onClick={actions}>
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuCheckboxItem defaultChecked={state === 'checked'} onCheckedChange={values}>
            Show hidden files
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button>Elsewhere</Button>
    </>
  )
  const trigger = screen.getByRole('button', { name: 'File' })
  if (state === 'closed') act(() => trigger.focus())
  else {
    await user.click(trigger)
    await settle()
    emitted.mockClear()
  }
  const checkbox = () => screen.getByRole('menuitemcheckbox', { name: 'Show hidden files' })
  return {
    emitted,
    channels: { action: actions, 'value-change': values },
    part: lookUp(
      {
        trigger: () => trigger,
        item: () => screen.getByRole('menuitem', { name: 'Duplicate' }),
        'checkbox-item': checkbox,
        outside: () => screen.getByRole('button', { name: 'Elsewhere', hidden: true }),
      },
      'dropdown menu'
    ),
    state: () => {
      if (state === 'checked' || state === 'unchecked')
        return checkbox().getAttribute('aria-checked') === 'true' ? 'checked' : 'unchecked'
      if (trigger.getAttribute('aria-expanded') !== 'true') return 'closed'
      return state === 'disabled' ? state : 'open'
    },
    origin: () => trigger,
    container: () => screen.getByRole('menu'),
  }
}

/** A text field (Input, Textarea): its value changes under the keys, its state does not. */
const textField =
  (
    draw: (props: {
      disabled: boolean
      invalid: boolean
      emitted: ReturnType<typeof vi.fn>
    }) => ReactElement
  ) =>
  async (state: string): Promise<Rendered> => {
    const emitted = vi.fn()
    render(draw({ disabled: state === 'disabled', invalid: state === 'invalid', emitted }))
    const control = screen.getByRole('textbox')
    return {
      emitted,
      part: lookUp({ control: () => control }, 'text field'),
      state: () => state,
    }
  }
fixtures.input = textField(({ disabled, invalid, emitted }) => (
  <Input
    aria-invalid={invalid || undefined}
    aria-label="Name"
    defaultValue="Ada"
    disabled={disabled}
    onChange={emitted}
  />
))
fixtures.textarea = textField(({ disabled, invalid, emitted }) => (
  <Textarea
    aria-invalid={invalid || undefined}
    aria-label="Notes"
    defaultValue="Ada"
    disabled={disabled}
    onChange={emitted}
  />
))
fixtures['toggle-group'] = async state => {
  const emitted = vi.fn()
  render(
    <ToggleGroup
      aria-label="Alignment"
      defaultValue={state === 'selected' ? ['center'] : []}
      onValueChange={emitted}
    >
      <ToggleGroupItem aria-label="Start" value="start">
        S
      </ToggleGroupItem>
      <ToggleGroupItem aria-label="Center" disabled={state === 'disabled'} value="center">
        C
      </ToggleGroupItem>
    </ToggleGroup>
  )
  const first = screen.getByRole('button', { name: 'Start' })
  const item = screen.getByRole('button', { name: 'Center' })
  return {
    emitted,
    // The input aims at the second item; the group's arrow key starts on the first.
    part: lookUp({ item: () => item, root: () => first }, 'toggle group'),
    state: () => {
      if (state === 'disabled') return 'disabled'
      return item.getAttribute('aria-pressed') === 'true' ? 'selected' : 'rest'
    },
  }
}

const baseState = (name: string): string => {
  const spec = specs[name] as unknown as { states: { precedence: string[] } }
  return spec.states.precedence.at(-1) ?? 'rest'
}

const here = dirname(fileURLToPath(import.meta.url))
const componentsDir = join(here, '../../../design/components')
const specs: Record<string, Spec> = Object.fromEntries(
  readdirSync(componentsDir).map((name: string) => [
    name,
    JSON.parse(readFileSync(join(componentsDir, name, 'component.json'), 'utf8')) as Spec,
  ])
)
const withTransitions = Object.keys(specs).filter(name =>
  Object.values(specs[name]?.behavior ?? {}).some(behavior => behavior.transitions)
)

const fire = async (user: ReturnType<typeof userEvent.setup>, rendered: Rendered, input: Input) => {
  if ('press' in input) await user.click(rendered.part(input.press))
  else {
    if (input.part) act(() => rendered.part(input.part as string).focus())
    if ('text' in input) await user.keyboard(input.text)
    else await user.keyboard(input.key === ' ' ? ' ' : `{${input.key}}`)
  }
  await settle()
}

const spies = (rendered: Rendered) => [rendered.emitted, ...Object.values(rendered.channels ?? {})]

describe('component transitions (packages/design)', () => {
  it('has a React fixture for every component whose spec writes transitions', () => {
    expect(withTransitions.filter(name => !fixtures[name])).toEqual([])
  })

  for (const name of withTransitions) {
    const fixture = fixtures[name]
    if (!fixture) continue
    for (const [behavior, { transitions = [] }] of Object.entries(specs[name]?.behavior ?? {}))
      for (const transition of transitions) {
        const input = JSON.stringify(transition.on)
        for (const state of transition.from ?? [baseState(name)])
          it(`${name} ${behavior}: ${input} from "${state}"`, async () => {
            const user = userEvent.setup()
            const rendered = await fixture(state, user)
            const before = rendered.focused?.()
            await fire(user, rendered, transition.on)
            expect(rendered.state()).toBe(transition.to ?? state)
            if (transition.emits)
              expect(
                rendered.channels?.[transition.emits] ?? rendered.emitted
              ).toHaveBeenCalledTimes(1)
            else for (const spy of spies(rendered)) expect(spy).not.toHaveBeenCalled()
            if (transition.focus === 'origin') expect(rendered.origin?.()).toHaveFocus()
            if (transition.focus === 'stays') {
              const on = transition.on
              expect('part' in on && on.part ? rendered.part(on.part) : before).toHaveFocus()
            }
            if (transition.focus === 'first-focusable')
              expect(rendered.container?.()).toContainElement(document.activeElement as HTMLElement)
            if (typeof transition.focus === 'object')
              expect(rendered.part(transition.focus.part)).toHaveFocus()
          })
        for (const state of transition.blockedBy ?? [])
          it(`${name} ${behavior}: ${input} does nothing while "${state}"`, async () => {
            const user = userEvent.setup()
            const rendered = await fixture(state, user)
            await fire(user, rendered, transition.on)
            expect(rendered.state()).toBe(state)
            for (const spy of spies(rendered)) expect(spy).not.toHaveBeenCalled()
          })
      }
  }
})
