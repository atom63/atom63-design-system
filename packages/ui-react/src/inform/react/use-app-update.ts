'use client'

import { toast } from '../../components/toaster'
import { useEffect, useRef } from 'react'

import { watchForUpdates } from '../updates/watch-for-updates'
import type { WatchForUpdatesOptions } from '../updates/watch-for-updates'

export interface UseAppUpdateOptions extends Omit<WatchForUpdatesOptions, 'onUpdate'> {
  /** Turn the watcher off, for example in development. Default true. */
  enabled?: boolean
  /** The toast's title. Default "A new version is available". */
  title?: string
  /** The toast's description. Default "Refresh to get the latest version.". */
  description?: string
  /** The refresh action's label. Default "Refresh". */
  actionLabel?: string
  /** Replaces the default toast, to present the update your own way. */
  onUpdate?: (liveBuildId: string) => void
}

/** The toast's id: a later check can never stack a second one. */
export const APP_UPDATE_TOAST_ID = 'a63-app-update'

/**
 * Offers a refresh once a newer deploy is live: one toast that stays until the reader
 * refreshes or dismisses it. It never reloads on its own, so nobody loses their place.
 */
export function useAppUpdate({
  enabled = true,
  title = 'A new version is available',
  description = 'Refresh to get the latest version.',
  actionLabel = 'Refresh',
  onUpdate,
  buildId,
  intervalMs,
  firstCheckMs,
  manifestUrl,
  fetcher,
}: UseAppUpdateOptions): void {
  // The latest presentation, read when an update arrives, so new props never restart the watcher.
  const present = useRef<(liveBuildId: string) => void>(() => undefined)
  present.current =
    onUpdate ??
    (() => {
      toast.info(title, {
        id: APP_UPDATE_TOAST_ID,
        description,
        duration: Number.POSITIVE_INFINITY,
        action: { label: actionLabel, onClick: () => window.location.reload() },
      })
    })

  useEffect(() => {
    if (!enabled) return
    return watchForUpdates({
      buildId,
      intervalMs,
      firstCheckMs,
      manifestUrl,
      fetcher,
      onUpdate: live => present.current(live),
    })
  }, [enabled, buildId, intervalMs, firstCheckMs, manifestUrl, fetcher])
}
