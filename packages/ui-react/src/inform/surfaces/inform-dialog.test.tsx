import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { declarations } from '../../../test/inform-css'
import { UIProvider } from '../../provider'
import { InformDialog } from './inform-dialog'

describe('InformDialog', () => {
  it('renders nothing when closed', () => {
    render(<InformDialog body="Body" open={false} title="Heads up" />)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders a modal dialog with its title and body when open', async () => {
    render(<InformDialog body="Something changed." open title="Heads up" />)

    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('Heads up')
    expect(dialog).toHaveTextContent('Something changed.')
  })

  it('moves focus into the dialog when it opens', async () => {
    render(<InformDialog body="Body" open title="Heads up" />)

    const dialog = await screen.findByRole('dialog')
    await waitFor(() => {
      expect(dialog.contains(document.activeElement)).toBe(true)
    })
  })

  it('puts the icon beside the text block, not inside the title', async () => {
    render(<InformDialog body="Body" open title="Heads up" />)

    const dialog = await screen.findByRole('dialog')
    const slot = dialog.querySelector('[data-slot="inform-icon"]')

    expect(slot).not.toBeNull()
    // Inside the header, so it shares the dialog's padding rather than sitting
    // outside it.
    expect(slot?.closest('[data-slot="dialog-header"]')).not.toBeNull()
  })

  it('dismisses on Escape', async () => {
    const onDismiss = vi.fn()
    render(<InformDialog body="Body" onDismiss={onDismiss} open title="Heads up" />)

    await screen.findByRole('dialog')
    await userEvent.keyboard('{Escape}')

    await waitFor(() => {
      expect(onDismiss).toHaveBeenCalledTimes(1)
    })
  })

  it('renders no close button when dismissal is disabled', async () => {
    render(<InformDialog body="Body" dismissable={false} open title="Heads up" />)

    await screen.findByRole('dialog')
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument()
  })

  it('ignores Escape and outside presses when dismissal is disabled', async () => {
    const onDismiss = vi.fn()
    render(
      <InformDialog body="Body" dismissable={false} onDismiss={onDismiss} open title="Heads up" />
    )

    const dialog = await screen.findByRole('dialog')
    await userEvent.keyboard('{Escape}')
    await userEvent.click(document.body)

    expect(onDismiss).not.toHaveBeenCalled()
    expect(dialog).toBeInTheDocument()
  })

  it('invokes an action', async () => {
    const onSelect = vi.fn()
    render(
      <InformDialog
        actions={[{ id: 'ok', label: 'Got it', onSelect, variant: 'primary' }]}
        body="Body"
        open
        title="Heads up"
      />
    )

    await userEvent.click(await screen.findByRole('button', { name: 'Got it' }))

    expect(onSelect).toHaveBeenCalledTimes(1)
  })

  it.each([
    [undefined, ['Got it', 'Not now']],
    ['macos', ['Not now', 'Got it']],
    ['windows', ['Got it', 'Not now']],
  ] as const)('puts the main action where %s has it', async (os, names) => {
    render(
      <UIProvider os={os}>
        <InformDialog
          actions={[
            { id: 'ok', label: 'Got it', onSelect: () => undefined, variant: 'primary' },
            { id: 'later', label: 'Not now', onSelect: () => undefined },
          ]}
          body="Body"
          dismissable={false}
          open
          title="Heads up"
        />
      </UIProvider>
    )

    await screen.findByRole('dialog')
    expect(screen.getAllByRole('button').map(button => button.textContent)).toEqual(names)
    await waitFor(() => expect(screen.getByRole('button', { name: 'Got it' })).toHaveFocus())
  })

  it('has no axe violations', async () => {
    render(
      <InformDialog
        actions={[{ id: 'ok', label: 'Got it', onSelect: () => undefined, variant: 'primary' }]}
        body="Something changed."
        open
        severity="warning"
        title="Heads up"
      />
    )

    await screen.findByRole('dialog')
    expect(await axe(document.body)).toHaveNoViolations()
  })

  it('keeps the label colour of a theme that draws the title as a caption bar', () => {
    // The severity tone alone is dark text on Retro's and Terminal's dark bar.
    const label = declarations('.a63-InformDialog .a63-Dialog-title').color
    expect(label).toBe('var(--a63-dialog-caption-label, var(--inform-tone))')
  })
})
