// A tap leaves :hover on what it touched, so a part's hover colours need a pointer that hovers.
import '@atom63/styles'
import './index.css'

import { render } from '@testing-library/react'
import { cdp, server, userEvent } from 'vitest/browser'

import {
  DestinationLink,
  Input,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Textarea,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  UIProvider,
} from '../.'
import { Calendar } from '../calendar'

const controls = {
  Calendar: [<Calendar key="c" mode="single" />, 'button'],
  DestinationLink: [
    <DestinationLink href="#a" key="d">
      Docs
    </DestinationLink>,
    'a',
  ],
  Input: [<Input aria-label="Name" key="i" variant="filled" />, '.a63-Input'],
  Switch: [<Switch aria-label="Sound" key="s" />, '[role="switch"]'],
  'Table row': [
    <Table key="t">
      <TableBody>
        <TableRow>
          <TableCell>Cell</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
    'tr',
  ],
  Textarea: [<Textarea aria-label="Note" key="n" variant="filled" />, '.a63-Textarea'],
  Toggle: [<Toggle key="g">Bold</Toggle>, 'button'],
  ToggleGroup: [
    <ToggleGroup defaultValue={['a']} key="tg" variant="ghost">
      <ToggleGroupItem value="a">Day</ToggleGroupItem>
      <ToggleGroupItem value="b">Week</ToggleGroupItem>
    </ToggleGroup>,
    'button:last-of-type',
  ],
} as const

// Only Chromium can be told it has a touchscreen.
describe.runIf(server.browser === 'chromium')('hover after a tap', () => {
  afterEach(() => userEvent.unhover(document.body))

  it.each(Object.entries(controls))(
    '%s: answers a mouse, and keeps nothing on a touchscreen',
    async (_, [control, selector]) => {
      const { container } = render(
        <UIProvider mode="light" theme="modern">
          <style>{'* { transition: none !important }'}</style>
          <div style={{ padding: 40 }}>{control}</div>
        </UIProvider>
      )
      const element = container.querySelector(selector)
      if (!element) throw new Error(`no ${selector}`)
      const look = () => {
        const { backgroundColor, borderTopColor, borderBottomColor, color } =
          getComputedStyle(element)
        return { backgroundColor, borderTopColor, borderBottomColor, color }
      }
      const touch = (enabled: boolean) =>
        cdp().send('Emulation.setTouchEmulationEnabled', { enabled })
      const rest = look()
      await userEvent.hover(element)
      expect(look()).not.toEqual(rest)
      await touch(true)
      try {
        expect(element.matches(':hover')).toBe(true)
        expect(look()).toEqual(rest)
      } finally {
        await touch(false)
      }
    }
  )
})
