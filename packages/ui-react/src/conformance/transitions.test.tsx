// Runs every transition the component specs in packages/design write down (ADR 0010 Phase 5)
// against the React renderer: the input, in each state it applies in, ends in the state, the
// event and the focus the spec names; in each state that blocks it, nothing happens.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { Button } from '../components/button'
import { Dialog, DialogClose, DialogPopup, DialogTitle, DialogTrigger } from '../components/dialog'

// Every browser reads focus()'s preventScroll option, and Base UI returns focus after an outside
// press only where it does; jsdom ignores the option, so read it here as a browser would.
const nativeFocus = HTMLElement.prototype.focus
HTMLElement.prototype.focus = function focus(options?: FocusOptions) {
  void options?.preventScroll
  nativeFocus.call(this, options)
}

type Input = { key: string; part?: string } | { press: string }
type Transition = {
  on: Input
  from?: string[]
  blockedBy?: string[]
  to?: string
  emits?: 'action' | 'open-change' | 'value-change'
  focus?: 'origin' | 'first-focusable' | 'stays' | { part: string }
}
type Spec = { behavior: Record<string, { transitions?: Transition[] }> }

/** A component rendered in one state, with a way to find its parts and read its state back. */
interface Rendered {
  emitted: ReturnType<typeof vi.fn>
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

const fixtures: Record<string, Fixture> = {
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
    await user.keyboard(input.key === ' ' ? ' ' : `{${input.key}}`)
  }
}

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
            if (transition.emits) expect(rendered.emitted).toHaveBeenCalledTimes(1)
            if (transition.focus === 'origin') expect(rendered.origin?.()).toHaveFocus()
            if (transition.focus === 'stays') expect(before).toHaveFocus()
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
            expect(rendered.emitted).not.toHaveBeenCalled()
          })
      }
  }
})
