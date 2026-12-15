import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from './drawer'

describe('Drawer', () => {
  it('renders content, title + description when open', () => {
    render(
      <Drawer open>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Detail</DrawerTitle>
            <DrawerDescription>A sheet.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>Body</DrawerBody>
          <DrawerFooter>Footer</DrawerFooter>
        </DrawerContent>
      </Drawer>
    )

    // Base UI renders the popup into a portal on the document body.
    expect(screen.getByText('Detail')).toBeInTheDocument()
    expect(screen.getByText('A sheet.')).toBeInTheDocument()
    expect(screen.getByText('Body')).toBeInTheDocument()

    const content = document.querySelector('[data-slot="drawer-content"]')
    expect(content).not.toBeNull()
    expect(content).toHaveClass('a63-Drawer-content')

    // Title/description map to the a63 recipe classes + slots.
    expect(document.querySelector('[data-slot="drawer-title"]')).toHaveClass('a63-Drawer-title')
    expect(document.querySelector('[data-slot="drawer-handle"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="drawer-body"]')).toHaveClass('a63-Drawer-body')
    expect(document.querySelector('[data-slot="drawer-footer"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="drawer-footer"]')).toHaveAttribute(
      'data-variant',
      'default'
    )
  })

  it('does not render content when closed', () => {
    render(
      <Drawer open={false}>
        <DrawerContent>
          <DrawerTitle>Hidden</DrawerTitle>
        </DrawerContent>
      </Drawer>
    )
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument()
  })

  it('draws no backdrop and passes the page through when modal={false}', () => {
    const { unmount } = render(
      <Drawer modal={false} open>
        <DrawerContent>
          <DrawerTitle>Ride</DrawerTitle>
        </DrawerContent>
      </Drawer>
    )
    expect(document.querySelector('[data-slot="drawer-overlay"]')).toBeNull()
    expect(document.querySelector('[data-slot="drawer-viewport"]')).toHaveAttribute(
      'data-modal',
      'false'
    )
    unmount()
    render(
      <Drawer open>
        <DrawerContent>
          <DrawerTitle>Detail</DrawerTitle>
        </DrawerContent>
      </Drawer>
    )
    expect(document.querySelector('[data-slot="drawer-overlay"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="drawer-viewport"]')).not.toHaveAttribute(
      'data-modal'
    )
  })

  it('sets the public gutter slot on the viewport and keeps the caller style', () => {
    const { unmount } = render(
      <Drawer open>
        <DrawerContent gutter="3rem" viewportProps={{ style: { color: 'red' } }}>
          <DrawerTitle>Detail</DrawerTitle>
        </DrawerContent>
      </Drawer>
    )
    const viewport = document.querySelector<HTMLElement>('[data-slot="drawer-viewport"]')
    expect(viewport?.style.getPropertyValue('--a63-drawer-gutter')).toBe('3rem')
    expect(viewport?.style.color).toBe('red')
    unmount()

    render(
      <Drawer open>
        <DrawerContent>
          <DrawerTitle>Detail</DrawerTitle>
        </DrawerContent>
      </Drawer>
    )
    expect(
      document
        .querySelector<HTMLElement>('[data-slot="drawer-viewport"]')
        ?.style.getPropertyValue('--a63-drawer-gutter')
    ).toBe('')
  })

  it('marks a modal drawer aria-modal, and a persistent one not', () => {
    const { unmount } = render(
      <Drawer open>
        <DrawerContent>
          <DrawerTitle>Detail</DrawerTitle>
        </DrawerContent>
      </Drawer>
    )
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
    unmount()
    render(
      <Drawer modal={false} open>
        <DrawerContent>
          <DrawerTitle>Ride</DrawerTitle>
        </DrawerContent>
      </Drawer>
    )
    expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-modal')
  })

  it('moves focus in on open, and Escape closes it and returns focus to the trigger', async () => {
    const user = userEvent.setup()
    render(
      <Drawer>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>Detail</DrawerTitle>
          <DrawerClose>Done</DrawerClose>
        </DrawerContent>
      </Drawer>
    )
    const trigger = screen.getByRole('button', { name: 'Open' })
    await user.click(trigger)
    const popup = await screen.findByRole('dialog')
    await waitFor(() => expect(popup).toContainElement(document.activeElement as HTMLElement))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    expect(trigger).toHaveFocus()
  })

  it('closes from a close control', async () => {
    const user = userEvent.setup()
    render(
      <Drawer>
        <DrawerTrigger>Open</DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>Detail</DrawerTitle>
          <DrawerClose>Done</DrawerClose>
        </DrawerContent>
      </Drawer>
    )
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await screen.findByRole('dialog')
    await user.click(screen.getByRole('button', { name: 'Done' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })
})
