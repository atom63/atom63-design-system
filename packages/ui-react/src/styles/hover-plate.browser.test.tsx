// The hover plate (@atom63/styles/utils/hover-plate), measured in Chromium: jsdom has no layout.
import '@atom63/styles'
import './index.css'

import { render } from '@testing-library/react'
import { cdp, commands, server, userEvent } from 'vitest/browser'

import {
  Accordion,
  AccordionActions,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  ButtonGroup,
  Item,
  ItemContent,
  ItemGroup,
  ItemTitle,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  UIProvider,
} from '../.'

declare module 'vitest/browser' {
  interface BrowserCommands {
    emulateReducedMotion(value: 'reduce' | null): Promise<void>
  }
}

const CLEAR = 'rgba(0, 0, 0, 0)'
const plate = (element: Element) => getComputedStyle(element, '::after')

async function settled(element: Element) {
  await Promise.all(element.getAnimations({ subtree: true }).map(animation => animation.finished))
}

const rows = {
  app: (
    <button className="hover-plate" data-testid="row" type="button">
      Row
    </button>
  ),
  'ghost Button': (
    <Button data-testid="row" type="button" variant="ghost">
      Row
    </Button>
  ),
  Item: (
    <Item data-testid="row" render={<button type="button" />}>
      <ItemContent>
        <ItemTitle>Row</ItemTitle>
      </ItemContent>
    </Item>
  ),
  'sidebar row': (
    <SidebarProvider>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton data-testid="row">Row</SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarProvider>
  ),
  'accordion row': (
    <Accordion>
      <AccordionItem value="a">
        <AccordionTrigger data-testid="row">Row</AccordionTrigger>
        <AccordionContent>Text</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
}

describe('hover plate', () => {
  afterEach(async () => {
    await userEvent.unhover(document.body)
    await commands.emulateReducedMotion(null)
  })

  it.each(Object.entries(rows))(
    '%s: grows from under its size behind still content',
    async (_, row) => {
      const { getByTestId } = render(
        <UIProvider mode="light" theme="modern">
          {/* A page's reset: the browser gives a button a grey fill of its own. */}
          <style>{'@layer base { button { background: none } }'}</style>
          <div style={{ inlineSize: 300 }}>{row}</div>
        </UIProvider>
      )
      const element = getByTestId('row')
      const box = element.getBoundingClientRect()
      expect(Number(plate(element).scale)).toBeLessThan(1)
      expect(plate(element).backgroundColor).toBe(CLEAR)
      expect(plate(element).pointerEvents).toBe('none')
      await userEvent.hover(element)
      await settled(element)
      expect(Number(plate(element).scale)).toBe(1)
      expect(plate(element).backgroundColor).not.toBe(CLEAR)
      expect(getComputedStyle(element).backgroundColor).toBe(CLEAR)
      expect(element.getBoundingClientRect().toJSON()).toEqual(box.toJSON())
    }
  )

  // A touchscreen keeps :hover on what was tapped last; only Chromium can be told it has one.
  it.runIf(server.browser === 'chromium').each(Object.entries(rows))(
    '%s: keeps nothing of the hover after a tap on a touchscreen',
    async (_, row) => {
      const touch = (enabled: boolean) =>
        cdp().send('Emulation.setTouchEmulationEnabled', { enabled })
      const { getByTestId } = render(
        <UIProvider mode="light" theme="retro">
          <style>{'@layer base { button { background: none } }'}</style>
          {row}
        </UIProvider>
      )
      const element = getByTestId('row')
      const look = () => {
        const { backgroundColor, boxShadow, color } = getComputedStyle(element)
        return { backgroundColor, boxShadow, color }
      }
      const rest = look()
      await touch(true)
      try {
        expect(matchMedia('(hover: none)').matches).toBe(true)
        await userEvent.hover(element)
        await settled(element)
        expect(element.matches(':hover')).toBe(true)
        expect(plate(element).opacity).toBe('0')
        expect(look()).toEqual(rest)
      } finally {
        await touch(false)
      }
      await settled(element)
      expect(plate(element).opacity).toBe('1')
    }
  )

  it('gives an app row the fill of an accordion row', async () => {
    const fills = []
    for (const row of [rows.app, rows['accordion row']]) {
      const { getByTestId, unmount } = render(
        <UIProvider mode="light" theme="modern">
          {row}
        </UIProvider>
      )
      const element = getByTestId('row')
      await userEvent.hover(element)
      await settled(element)
      fills.push(plate(element).backgroundColor)
      await userEvent.unhover(element)
      unmount()
    }
    expect(fills[0]).toBe(fills[1])
  })

  it('only fades under reduced motion and in a theme that keeps its hover still', async () => {
    const { getByTestId, rerender } = render(
      <UIProvider mode="light" theme="windows">
        {rows.Item}
      </UIProvider>
    )
    expect(Number(plate(getByTestId('row')).scale)).toBe(1)
    await commands.emulateReducedMotion('reduce')
    rerender(
      <UIProvider mode="light" theme="modern">
        {rows.Item}
      </UIProvider>
    )
    expect(Number(plate(getByTestId('row')).scale)).toBe(1)
  })

  it('leaves a selected row its own fill', async () => {
    const { getByTestId } = render(
      <UIProvider mode="light" theme="modern">
        <Item data-selected="" data-testid="row" render={<button type="button" />}>
          Row
        </Item>
      </UIProvider>
    )
    const row = getByTestId('row')
    await userEvent.hover(row)
    await settled(row)
    expect(plate(row).backgroundColor).toBe(CLEAR)
    expect(getComputedStyle(row).backgroundColor).not.toBe(CLEAR)
  })

  it('keeps clear of the edge of a card that joins its rows, in a concentric corner', () => {
    const { getByTestId, getByRole } = render(
      <UIProvider mode="light" theme="modern">
        <ItemGroup variant="inset">{rows.Item}</ItemGroup>
      </UIProvider>
    )
    const row = getByTestId('row')
    const style = plate(row)
    const gap = Number.parseFloat(style.insetInlineStart) + row.clientLeft
    expect(gap).toBe(4)
    expect(Number.parseFloat(style.borderTopLeftRadius)).toBe(
      Number.parseFloat(getComputedStyle(getByRole('list')).borderTopLeftRadius) - gap
    )
  })

  it('leaves the fill of a pressed or grouped button in view', async () => {
    const { getByTestId } = render(
      <UIProvider mode="light" theme="macos">
        <Button data-pressed="" data-testid="pressed" type="button" variant="ghost">
          On
        </Button>
        <ButtonGroup>
          <Button aria-pressed data-testid="member" type="button" variant="ghost">
            Day
          </Button>
          <Button type="button" variant="ghost">
            Week
          </Button>
        </ButtonGroup>
      </UIProvider>
    )
    for (const id of ['pressed', 'member']) {
      const button = getByTestId(id)
      const rest = getComputedStyle(button).backgroundColor
      expect(rest).not.toBe(CLEAR)
      await userEvent.hover(button)
      await settled(button)
      expect(getComputedStyle(button).backgroundColor).toBe(rest)
      const { backgroundColor, display } = plate(button)
      expect(display === 'none' || backgroundColor === CLEAR).toBe(true)
    }
  })

  it('leaves an open sidebar row its one fill', async () => {
    const { getByTestId } = render(
      <UIProvider mode="light" theme="macos">
        <SidebarProvider>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton data-open="" data-testid="row">
                Row
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarProvider>
      </UIProvider>
    )
    const row = getByTestId('row')
    await userEvent.hover(row)
    await settled(row)
    expect(plate(row).backgroundColor).toBe(CLEAR)
  })

  it('keeps a scrolling container from scrolling sideways under an accordion row', async () => {
    const { getByTestId } = render(
      <UIProvider mode="light" theme="modern">
        <div data-testid="scroller" style={{ inlineSize: 300, overflow: 'auto' }}>
          {rows['accordion row']}
        </div>
      </UIProvider>
    )
    const row = getByTestId('row')
    await userEvent.hover(row)
    await settled(row)
    expect(Number.parseFloat(plate(row).insetInlineEnd)).toBe(-8)
    const scroller = getByTestId('scroller')
    expect(scroller.scrollWidth).toBe(scroller.clientWidth)
  })

  it('fills the joined row, square, in a theme that gives the plate no inset', () => {
    const { getByTestId } = render(
      <UIProvider mode="light" theme="windows">
        <ItemGroup variant="inset">{rows.Item}</ItemGroup>
      </UIProvider>
    )
    const row = getByTestId('row')
    const style = plate(row)
    expect(Number.parseFloat(style.insetInlineStart) + row.clientLeft).toBe(0)
    expect(style.borderTopLeftRadius).toBe('0px')
  })

  it('reaches past an accordion label without widening what scrolls, and stops short of the actions', async () => {
    const { getByTestId, getByText } = render(
      <UIProvider mode="light" theme="modern">
        <div data-testid="scroller" style={{ inlineSize: 360, overflow: 'auto' }}>
          <Accordion>
            <AccordionItem value="a">
              <AccordionTrigger data-testid="row">
                A name long enough to wrap onto a second line
              </AccordionTrigger>
              <AccordionActions>
                <Button type="button">Share</Button>
              </AccordionActions>
              <AccordionContent>Text</AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </UIProvider>
    )
    const scroller = getByTestId('scroller')
    const row = getByTestId('row')
    const share = getByText('Share').closest('button')
    if (!share) throw new Error('no action')
    expect(scroller.scrollWidth).toBe(scroller.clientWidth)
    await userEvent.hover(row)
    await settled(row)
    expect(Number.parseFloat(plate(row).insetInlineStart)).toBe(-8)
    expect(scroller.scrollWidth).toBe(scroller.clientWidth)
    const [rowBox, shareBox] = [row, share].map(node => node.getBoundingClientRect())
    expect(shareBox.left - rowBox.right).toBeCloseTo(16, 2)
    expect(shareBox.right).toBeCloseTo(scroller.getBoundingClientRect().right, 2)
    // In line with the indicator on the label's first line, not with the middle of a wrapped label.
    const mark = row.querySelector('.a63-Accordion-indicator')?.getBoundingClientRect()
    if (!mark) throw new Error('no indicator')
    expect(rowBox.height).toBeGreaterThan(50)
    expect(Math.abs(shareBox.top + shareBox.height / 2 - mark.top - mark.height / 2)).toBeLessThan(
      1
    )
  })

  it('stays inside the edge of an outlined row, and covers the clear edge of a plain one', () => {
    const { getByTestId } = render(
      <UIProvider mode="light" theme="modern">
        <Item data-testid="outline" render={<button type="button" />} variant="outline" />
        <Item data-testid="plain" render={<button type="button" />} />
      </UIProvider>
    )
    expect(plate(getByTestId('outline')).insetInlineStart).toBe('0px')
    expect(Number.parseFloat(plate(getByTestId('plain')).insetInlineStart)).toBeLessThan(0)
  })

  it('does not draw the shadow of a pressed ghost Button a second time', () => {
    const { getByTestId } = render(
      <UIProvider mode="light" theme="aqua">
        <Button data-pressed="" data-testid="on" type="button" variant="ghost">
          On
        </Button>
      </UIProvider>
    )
    expect(plate(getByTestId('on')).boxShadow).toBe('none')
  })
})
