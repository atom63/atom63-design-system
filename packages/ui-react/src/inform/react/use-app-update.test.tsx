import { toast } from '../../components/toaster'
import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { APP_UPDATE_TOAST_ID, useAppUpdate } from './use-app-update'

vi.mock('../../components/toaster', () => ({ toast: { info: vi.fn() } }))

const live = (buildId: string) =>
  vi.fn(async () => ({ ok: true, json: async () => ({ buildId }) }) as Response)

describe('useAppUpdate', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('shows one persistent refresh toast when a newer deploy is live', async () => {
    renderHook(() => useAppUpdate({ buildId: 'v1', fetcher: live('v2') }))
    await vi.advanceTimersByTimeAsync(2000)
    expect(toast.info).toHaveBeenCalledTimes(1)
    const [title, options] = vi.mocked(toast.info).mock.calls[0]!
    expect(title).toBe('A new version is available')
    expect(options).toMatchObject({
      id: APP_UPDATE_TOAST_ID,
      duration: Number.POSITIVE_INFINITY,
      closeButton: true,
      action: { label: 'Refresh' },
    })
    expect(options).not.toHaveProperty('position')
  })

  it('takes a position of its own', async () => {
    renderHook(() =>
      useAppUpdate({ buildId: 'v1', fetcher: live('v2'), position: 'bottom-center' })
    )
    await vi.advanceTimersByTimeAsync(2000)
    expect(vi.mocked(toast.info).mock.calls[0]![1]).toMatchObject({ position: 'bottom-center' })
  })

  it('stays quiet when disabled or on the same deploy, and hands over to onUpdate', async () => {
    renderHook(() => useAppUpdate({ buildId: 'v1', fetcher: live('v2'), enabled: false }))
    renderHook(() => useAppUpdate({ buildId: 'v2', fetcher: live('v2') }))
    const onUpdate = vi.fn()
    renderHook(() => useAppUpdate({ buildId: 'v1', fetcher: live('v3'), onUpdate }))
    await vi.advanceTimersByTimeAsync(2000)
    expect(toast.info).not.toHaveBeenCalled()
    expect(onUpdate).toHaveBeenCalledWith('v3')
  })
})
