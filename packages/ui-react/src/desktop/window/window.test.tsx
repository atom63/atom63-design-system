import { UIProvider } from '../../provider'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { type ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { Window, WindowBody, WindowTitleBar } from './window'

type Os = 'macos' | 'windows'

function setup(
  os: Os | undefined,
  bar: Partial<ComponentProps<typeof WindowTitleBar>> = {},
  frame: ComponentProps<typeof Window> = {}
) {
  const handlers = { onClose: vi.fn(), onMaximize: vi.fn(), onMinimize: vi.fn() }
  const view = render(
    <UIProvider os={os}>
      <Window {...frame}>
        <WindowTitleBar data-testid="bar" title="Notes" {...handlers} {...bar} />
        <WindowBody>Body</WindowBody>
      </Window>
    </UIProvider>
  )
  return {
    ...handlers,
    bar: screen.getByTestId('bar'),
    container: view.container,
    unmount: view.unmount,
  }
}

const namesIn = (bar: HTMLElement): (string | null)[] =>
  within(bar)
    .getAllByRole('button')
    .map(button => button.getAttribute('aria-label'))

describe('Window', () => {
  it('is a region named by its title', async () => {
    const { container } = setup('macos')
    expect(screen.getByRole('region', { name: 'Notes' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('puts the controls where macOS has them', () => {
    const { bar } = setup('macos')
    expect(namesIn(bar)).toEqual(['Close', 'Minimize', 'Zoom'])
    const parts = [
      ...bar.querySelectorAll('[data-slot="window-controls"], [data-slot="window-title"]'),
    ]
    expect(parts.map(part => part.getAttribute('data-slot'))).toEqual([
      'window-controls',
      'window-title',
    ])
    expect(screen.getByRole('region')).toHaveAttribute('data-control-style', 'traffic')
  })

  it('puts the controls where Windows has them', () => {
    const { bar } = setup('windows')
    expect(namesIn(bar)).toEqual(['Minimize', 'Maximize', 'Close'])
    expect(bar.lastElementChild).toHaveAttribute('data-slot', 'window-controls')
    expect(screen.getByRole('region')).toHaveAttribute('data-control-style', 'caption')
  })

  it('draws only the controls that have a handler', () => {
    const { bar } = setup('windows', { onMaximize: undefined, onMinimize: undefined })
    expect(namesIn(bar)).toEqual(['Close'])
  })

  it('names the maximize control Restore when the window is maximized', () => {
    const { bar } = setup('windows', {}, { maximized: true })
    expect(namesIn(bar)).toEqual(['Minimize', 'Restore', 'Close'])
  })

  it('takes translated names', () => {
    const { bar } = setup('windows', { labels: { close: 'Fermer' } })
    expect(namesIn(bar)).toEqual(['Minimize', 'Maximize', 'Fermer'])
  })

  it('runs a control once without starting a drag', async () => {
    const onMouseDown = vi.fn()
    const onPointerDown = vi.fn()
    const { onClose } = setup('macos', { onMouseDown, onPointerDown })
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledOnce()
    expect(onMouseDown).not.toHaveBeenCalled()
    expect(onPointerDown).not.toHaveBeenCalled()
    await userEvent.click(screen.getByText('Notes'))
    expect(onPointerDown).toHaveBeenCalledOnce()
  })

  it('keeps the click of a control or menu item from the window', async () => {
    const onClick = vi.fn()
    const { bar, onMinimize } = setup('windows', {}, { onClick })
    await userEvent.click(screen.getByRole('button', { name: 'Minimize' }))
    fireEvent.contextMenu(bar)
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Minimize' }))
    expect(onMinimize).toHaveBeenCalledTimes(2)
    expect(onClick).not.toHaveBeenCalled()
    await userEvent.click(screen.getByText('Body'))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('leaves the presses of extra controls out of the bar handlers', async () => {
    const bar = { onDoubleClick: vi.fn(), onMouseDown: vi.fn(), onPointerDown: vi.fn() }
    const onWindowPress = vi.fn()
    const { onMaximize } = setup(
      'windows',
      { ...bar, children: <input aria-label="Search" /> },
      { onPointerDown: onWindowPress }
    )
    const search = screen.getByRole('textbox', { name: 'Search' })
    await userEvent.dblClick(search)
    expect(search).toHaveFocus()
    for (const handler of Object.values(bar)) expect(handler).not.toHaveBeenCalled()
    expect(onMaximize).not.toHaveBeenCalled()
    expect(onWindowPress).toHaveBeenCalled()
    fireEvent.contextMenu(search)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('leaves the presses of tools before and after the title out of the bar handlers', async () => {
    const bar = { onDoubleClick: vi.fn(), onMouseDown: vi.fn(), onPointerDown: vi.fn() }
    const tools = { children: <button type="button">Share</button> }
    const { bar: element, onMaximize } = setup('windows', {
      ...bar,
      ...tools,
      leading: <button type="button">Back</button>,
      variant: 'toolbar',
    })
    for (const name of ['Back', 'Share']) {
      await userEvent.dblClick(screen.getByRole('button', { name }))
      fireEvent.contextMenu(screen.getByRole('button', { name }))
    }
    for (const handler of Object.values(bar)) expect(handler).not.toHaveBeenCalled()
    expect(onMaximize).not.toHaveBeenCalled()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(namesIn(element).slice(-3)).toEqual(['Minimize', 'Maximize', 'Close'])
  })

  it('puts the title at the start beside tools', () => {
    expect(setup('macos').bar).toHaveAttribute('data-title-align', 'center')
    cleanup()
    expect(setup('macos', { variant: 'toolbar' }).bar).toHaveAttribute('data-title-align', 'start')
  })

  it('maximizes on a double click of the bar, not of a control', async () => {
    for (const os of ['macos', 'windows'] as const) {
      const { onMaximize, unmount } = setup(os)
      await userEvent.dblClick(screen.getByRole('button', { name: 'Minimize' }))
      expect(onMaximize, os).not.toHaveBeenCalled()
      await userEvent.dblClick(screen.getByText('Notes'))
      expect(onMaximize, os).toHaveBeenCalledOnce()
      unmount()
    }
  })

  it('opens the window menu on Windows', async () => {
    const { bar, onMaximize } = setup('windows')
    fireEvent.contextMenu(bar)
    const menu = await screen.findByRole('menu')
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map(item => item.textContent)
    ).toEqual(['Restore', 'Minimize', 'Maximize', 'Close'])
    expect(within(menu).getByRole('menuitem', { name: 'Restore' })).toHaveAttribute(
      'aria-disabled',
      'true'
    )
    await userEvent.click(within(menu).getByRole('menuitem', { name: 'Maximize' }))
    expect(onMaximize).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument())
  })

  it('has no window menu on macOS', () => {
    const { bar } = setup('macos')
    expect(fireEvent.contextMenu(bar)).toBe(true)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('marks a window behind another', () => {
    setup('macos', {}, { active: false })
    expect(screen.getByRole('region')).toHaveAttribute('data-inactive')
  })
})
