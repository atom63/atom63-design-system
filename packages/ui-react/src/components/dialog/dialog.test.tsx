import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from './dialog'

function Example() {
  return (
    <Dialog defaultOpen>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Title</DialogTitle>
          <DialogDescription>Description</DialogDescription>
        </DialogHeader>
        <DialogPanel>Body</DialogPanel>
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

describe('Dialog', () => {
  it('renders the trigger with its slot', () => {
    render(<Example />)
    const trigger = screen.getByText('Open')
    expect(trigger).toHaveClass('a63-Dialog-trigger')
    expect(trigger).toHaveAttribute('data-slot', 'dialog-trigger')
  })

  it('renders the open popup + its parts', () => {
    render(<Example />)
    const popup = document.querySelector('[data-slot="dialog-popup"]')
    expect(popup).not.toBeNull()
    expect(popup).toHaveClass('a63-Dialog-popup')
    expect(popup).toHaveAttribute('data-size', 'md')
    expect(popup).toHaveAttribute('data-mobile-placement', 'bottom')
    expect(document.querySelector('[data-slot="dialog-backdrop"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="dialog-header"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="dialog-title"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="dialog-description"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="dialog-panel"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="dialog-footer"]')).not.toBeNull()
  })

  it('renders a default close button', () => {
    render(<Example />)
    expect(document.querySelector('[data-slot="dialog-close-button"]')).not.toBeNull()
  })

  it('lets closeProps replace the close icon', () => {
    render(
      <Dialog defaultOpen>
        <DialogContent closeProps={{ children: <span data-testid="custom-close">×</span> }}>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    const close = document.querySelector('[data-slot="dialog-close-button"]')
    expect(close).not.toBeNull()
    expect(close?.querySelector('[data-testid="custom-close"]')).not.toBeNull()
    expect(close?.querySelector('svg')).toBeNull()
  })

  it('reflects the footer variant', () => {
    render(<Example />)
    const footer = document.querySelector('[data-slot="dialog-footer"]')
    expect(footer).toHaveAttribute('data-variant', 'default')
  })

  it('marks a modal dialog with aria-modal', async () => {
    render(<Example />)
    expect(await screen.findByRole('dialog')).toHaveAttribute('aria-modal', 'true')
  })

  it('marks a focus-trapping dialog with aria-modal', async () => {
    render(
      <Dialog defaultOpen modal="trap-focus">
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    expect(await screen.findByRole('dialog')).toHaveAttribute('aria-modal', 'true')
  })

  it('leaves aria-modal off a non-modal dialog', async () => {
    render(
      <Dialog defaultOpen modal={false}>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    expect(await screen.findByRole('dialog')).not.toHaveAttribute('aria-modal')
  })

  it('draws no backdrop and passes the page through when modal={false}', () => {
    const { unmount } = render(
      <Dialog modal={false} open>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    expect(document.querySelector('[data-slot="dialog-backdrop"]')).toBeNull()
    expect(document.querySelector('[data-slot="dialog-viewport"]')).toHaveAttribute(
      'data-modal',
      'false'
    )
    unmount()
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Title</DialogTitle>
        </DialogContent>
      </Dialog>
    )
    expect(document.querySelector('[data-slot="dialog-backdrop"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="dialog-viewport"]')).not.toHaveAttribute(
      'data-modal'
    )
  })
})
