import { fireEvent, render, screen } from '@testing-library/react'
import * as React from 'react'
import { describe, expect, it } from 'vitest'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './alert-dialog'

function Example() {
  return (
    <AlertDialog defaultOpen>
      <AlertDialogTrigger>Delete</AlertDialogTrigger>
      <AlertDialogPopup variant="error">
        <AlertDialogHeader>
          <AlertDialogMedia>!</AlertDialogMedia>
          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
          <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  )
}

describe('AlertDialog', () => {
  it('renders the trigger with its slot', () => {
    render(<Example />)
    const trigger = screen.getByText('Delete', { selector: '[data-slot="alert-dialog-trigger"]' })
    expect(trigger).toHaveClass('a63-AlertDialog-trigger')
  })

  it('renders the open popup + its parts', () => {
    render(<Example />)
    const popup = document.querySelector('[data-slot="alert-dialog-popup"]')
    expect(popup).not.toBeNull()
    expect(popup).toHaveClass('a63-AlertDialog-popup')
    expect(popup).toHaveAttribute('data-variant', 'error')
    expect(popup).toHaveAttribute('data-size', 'md')
    expect(document.querySelector('[data-slot="alert-dialog-backdrop"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="alert-dialog-media"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="alert-dialog-title"]')).not.toBeNull()
    expect(document.querySelector('[data-slot="alert-dialog-description"]')).not.toBeNull()
  })

  it('accepts the deprecated variant and size names', () => {
    render(
      <AlertDialog defaultOpen>
        <AlertDialogPopup size="default" variant="destructive">
          <AlertDialogTitle>Delete?</AlertDialogTitle>
        </AlertDialogPopup>
      </AlertDialog>
    )
    const popup = document.querySelector('[data-slot="alert-dialog-popup"]')
    expect(popup).toHaveAttribute('data-variant', 'error')
    expect(popup).toHaveAttribute('data-size', 'md')
  })

  it('renders action + cancel as Buttons', () => {
    render(<Example />)
    const action = document.querySelector('[data-trigger-slot="alert-dialog-action"]')
    const cancel = document.querySelector('[data-trigger-slot="alert-dialog-cancel"]')
    expect(action).not.toBeNull()
    expect(action).toHaveClass('a63-Button')
    expect(cancel).not.toBeNull()
    expect(cancel).toHaveClass('a63-Button')
  })

  it('contains the alert dialog in its container without locking the page', () => {
    function Contained({ onAction }: { onAction: () => void }) {
      const containerRef = React.useRef<HTMLDivElement>(null)
      return (
        <div data-testid="region" ref={containerRef}>
          <AlertDialog container={containerRef} defaultOpen>
            <AlertDialogPopup>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear the chat?</AlertDialogTitle>
                <AlertDialogDescription>This removes every message.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={onAction}>Clear</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogPopup>
          </AlertDialog>
        </div>
      )
    }
    let actions = 0
    render(
      <Contained
        onAction={() => {
          actions += 1
        }}
      />
    )
    const region = screen.getByTestId('region')
    const popup = region.querySelector('[data-slot="alert-dialog-popup"]')
    expect(popup).not.toBeNull()
    expect(popup).toHaveClass('a63-AlertDialog-popup')
    expect(popup).toHaveAttribute('role', 'alertdialog')
    expect(popup).toHaveAttribute('data-contained')
    expect(popup).not.toHaveAttribute('aria-modal')
    expect(popup).not.toHaveAttribute('data-stick-bottom')
    expect(region.querySelector('[data-slot="alert-dialog-backdrop"]')).toHaveAttribute(
      'data-contained'
    )
    expect(region.querySelector('[data-slot="alert-dialog-header"]')).not.toBeNull()
    expect(region.querySelector('[data-slot="alert-dialog-portal"]')).toHaveAttribute(
      'data-contained'
    )
    expect(screen.getByRole('alertdialog', { name: 'Clear the chat?' })).toBe(popup)
    // The page stays in reach: nothing outside the container is hidden or locked.
    expect(document.body).not.toHaveAttribute('aria-hidden')
    expect(document.documentElement.style.overflow).not.toBe('hidden')

    fireEvent.click(screen.getByText('Clear'))
    expect(actions).toBe(1)
  })
})
