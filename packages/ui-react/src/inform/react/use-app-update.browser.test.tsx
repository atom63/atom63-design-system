import { act, render, screen, waitFor } from '@testing-library/react'
import { userEvent } from 'vitest/browser'
import { afterEach, expect, it } from 'vitest'

import { toast, Toaster } from '../../components/toaster'
import { useAppUpdate, type UseAppUpdateOptions } from './use-app-update'

/* The offer on a real Toaster that shows no close buttons of its own, with the live deploy
   in the test's hands. Real focus and Sonner's own dismissal are what jsdom cannot show. */
let live = 'v1'
const fetcher = async () => Response.json({ buildId: live })

function App({ position }: Pick<UseAppUpdateOptions, 'position'>) {
  useAppUpdate({ buildId: 'v1', fetcher, firstCheckMs: 10, intervalMs: 50, position })
  return (
    <>
      <button type="button">Page control</button>
      <Toaster closeButton={false} position="top-center" />
    </>
  )
}

const offer = () => screen.queryByText('A new version is available')
const checks = () => new Promise(resolve => setTimeout(resolve, 300))

afterEach(() => {
  act(() => void toast.dismiss())
  live = 'v1'
})

it('is closed from the keyboard, stays closed for that deploy, and returns for the next', async () => {
  render(<App />)
  live = 'v2'
  await waitFor(() => expect(offer()).not.toBeNull())

  const control = screen.getByRole('button', { name: 'Page control' })
  control.focus()
  const close = screen.getByRole('button', { name: 'Close toast' })
  for (let presses = 0; presses < 5 && document.activeElement !== close; presses += 1) {
    await userEvent.tab()
  }
  expect(document.activeElement).toBe(close)
  await userEvent.keyboard('{Enter}')
  await waitFor(() => expect(offer()).toBeNull())
  await waitFor(() => expect(document.activeElement).toBe(control))

  await checks()
  expect(offer()).toBeNull()

  live = 'v3'
  await waitFor(() => expect(offer()).not.toBeNull())
  expect(screen.getAllByText('A new version is available')).toHaveLength(1)
})

it('sits where it is told, away from the Toaster', async () => {
  render(<App position="bottom-center" />)
  live = 'v2'
  await waitFor(() => expect(offer()).not.toBeNull())
  const list = offer()?.closest('ol')
  expect(list).toHaveAttribute('data-y-position', 'bottom')
})
