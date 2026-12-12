import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { useOpenChangeOnce } from './open-change-once'

type Details = { reason: string; isCanceled?: boolean }

describe('useOpenChangeOnce', () => {
  it('drops a second report of the state an uncontrolled popup already reported', () => {
    const onOpenChange = vi.fn()
    const { result } = renderHook(() =>
      useOpenChangeOnce<Details>({ defaultOpen: true, onOpenChange })
    )
    result.current.onOpenChange(false, { reason: 'outside-press' })
    result.current.onOpenChange(false, { reason: 'focus-out' })
    expect(onOpenChange.mock.calls).toEqual([[false, { reason: 'outside-press' }]])
    result.current.onOpenChange(true, { reason: 'trigger-press' })
    expect(onOpenChange).toHaveBeenCalledTimes(2)
  })

  it('reports again while a controlled popup stays open, and drops what it already shows', () => {
    const onOpenChange = vi.fn()
    const { result, rerender } = renderHook(
      ({ open }: { open: boolean }) => useOpenChangeOnce<Details>({ open, onOpenChange }),
      { initialProps: { open: true } }
    )
    // The owner keeps it open: the next press asks again.
    result.current.onOpenChange(false, { reason: 'outside-press' })
    result.current.onOpenChange(false, { reason: 'escape-key' })
    expect(onOpenChange).toHaveBeenCalledTimes(2)
    // The owner closes it: a late report of the same change is dropped.
    rerender({ open: false })
    result.current.onOpenChange(false, { reason: 'focus-out' })
    expect(onOpenChange).toHaveBeenCalledTimes(2)
  })

  it('keeps the state a cancelled change leaves, and follows a completed one', () => {
    const onOpenChange = vi.fn()
    const { result } = renderHook(() => useOpenChangeOnce<Details>({ onOpenChange }))
    result.current.onOpenChange(true, { reason: 'trigger-press', isCanceled: true })
    result.current.onOpenChange(true, { reason: 'trigger-press' })
    expect(onOpenChange).toHaveBeenCalledTimes(2)
    result.current.onOpenChangeComplete(false)
    result.current.onOpenChange(true, { reason: 'trigger-press' })
    expect(onOpenChange).toHaveBeenCalledTimes(3)
  })
})
