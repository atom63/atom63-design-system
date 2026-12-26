// Runs the transition cases of packages/design (generated/transitions.json, which each test file
// imports; lib/transitions.mjs says what a case means) against the React renderer: each case renders a fixture (fixtures.tsx)
// in its state, gives it the input, and checks the state, the event and the focus it ends with.
// transitions.test.tsx runs them in jsdom, transitions.browser.test.tsx in a browser.
import { act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { type Emit, type Rendered, fixtures, settle } from './fixtures'

type Input = { key: string; part?: string } | { text: string; part?: string } | { press: string }
type Focus = 'origin' | 'first-focusable' | 'stays' | { part: string }
export type TransitionCase = {
  id: string
  component: string
  on: Input
  state: string
  blocked?: true
  // `Record` keeps the `focus` key out of check:craft's `focus:` utility scan.
  expect?: { state: string; emits: Emit | null } & Record<'focus', Focus | null>
}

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

const focusIs = (element: Element | undefined) => expect(document.activeElement).toBe(element)

/** Declares a test for every case of the components `include` accepts. */
export function runTransitions(
  cases: readonly TransitionCase[],
  where: string,
  include: (component: string) => boolean
): void {
  const components = [...new Set(cases.map(c => c.component))].filter(include)

  // renderers.json names this block as the web's transitions check.
  describe('component transitions (packages/design)', () => {
    describe(where, () => {
      it('has a React fixture for every component whose spec writes transitions', () => {
        expect(components.filter(name => !fixtures[name])).toEqual([])
      })

      for (const c of cases) {
        const fixture = fixtures[c.component]
        if (!fixture || !include(c.component)) continue
        const input = JSON.stringify(c.on)
        const expected = c.expect
        if (c.blocked || !expected)
          it(`${c.id}: ${input} does nothing while "${c.state}"`, async () => {
            const user = userEvent.setup({ pointerEventsCheck: 0 })
            const rendered = await fixture(c.state, user)
            await fire(user, rendered, c.on)
            expect(rendered.state()).toBe(c.state)
            for (const spy of spies(rendered)) expect(spy).not.toHaveBeenCalled()
          })
        else
          it(`${c.id}: ${input} from "${c.state}"`, async () => {
            const user = userEvent.setup({ pointerEventsCheck: 0 })
            const rendered = await fixture(c.state, user)
            const before = rendered.focused?.()
            await fire(user, rendered, c.on)
            // A popup that animates out leaves the page when the animation ends, which takes
            // Firefox longer than a frame.
            await vi.waitFor(() => expect(rendered.state()).toBe(expected.state))
            if (expected.emits)
              expect(rendered.channels?.[expected.emits] ?? rendered.emitted).toHaveBeenCalledTimes(
                1
              )
            else for (const spy of spies(rendered)) expect(spy).not.toHaveBeenCalled()
            // A popup can move focus a frame or two after it opens; wait for it, within the timeout.
            const focus = expected.focus
            await vi.waitFor(() => {
              if (focus === 'origin') focusIs(rendered.origin?.())
              if (focus === 'stays')
                focusIs('part' in c.on && c.on.part ? rendered.part(c.on.part) : before)
              if (focus === 'first-focusable')
                expect(rendered.container?.().contains(document.activeElement)).toBe(true)
              if (typeof focus === 'object' && focus) focusIs(rendered.part(focus.part))
            })
          })
      }
    })
  })
}
