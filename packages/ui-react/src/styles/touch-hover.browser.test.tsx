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

  it('shows the press of a control that has no pressed look of its own', async () => {
    const { container } = render(
      <UIProvider mode="light" theme="modern">
        <style>{'* { transition: none !important }'}</style>
        <Calendar mode="single" />
      </UIProvider>
    )
    const next = container.querySelectorAll('button')[1]
    const fill = () => getComputedStyle(next).backgroundColor
    const rest = fill()
    const { x, y, width, height } = next.getBoundingClientRect()
    const frame = window.frameElement?.getBoundingClientRect()
    const at = {
      x: x + width / 2 + (frame?.x ?? 0),
      y: y + height / 2 + (frame?.y ?? 0),
      button: 'left' as const,
      clickCount: 1,
    }
    await cdp().send('Emulation.setTouchEmulationEnabled', { enabled: true })
    try {
      await cdp().send('Input.dispatchMouseEvent', { ...at, type: 'mousePressed' })
      expect(next.matches(':active')).toBe(true)
      expect(fill()).not.toBe(rest)
      await cdp().send('Input.dispatchMouseEvent', { ...at, type: 'mouseReleased' })
      expect(fill()).toBe(rest)
    } finally {
      await cdp().send('Emulation.setTouchEmulationEnabled', { enabled: false })
    }
  })

  it('leaves a current row with a toggle its one plate', async () => {
    const { container } = render(
      <UIProvider mode="light" theme="macos">
        <style>{'* { transition: none !important }'}</style>
        <div className="a63-SidebarNavTree-row">
          <a
            className="a63-Sidebar-menu-button a63-SidebarNavTree-item a63-SidebarNavTree-row-item"
            data-active="true"
            href="#a"
          >
            Guides
          </a>
        </div>
      </UIProvider>
    )
    const link = container.querySelector('a')
    if (!link) throw new Error('no link')
    const rest = getComputedStyle(link).backgroundColor
    await cdp().send('Emulation.setTouchEmulationEnabled', { enabled: true })
    try {
      await userEvent.hover(link)
      expect(getComputedStyle(link).backgroundColor).toBe(rest)
    } finally {
      await cdp().send('Emulation.setTouchEmulationEnabled', { enabled: false })
    }
  })
})
