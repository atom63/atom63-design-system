const STALE_RELOAD_KEY = 'a63:stale-chunk-reload'

/** The shortest time between two stale-chunk reloads. */
export const STALE_RELOAD_COOLDOWN_MS = 10_000

/**
 * Whether a failed chunk load should reload the page. A tab opened before a deploy asks
 * for chunks the new deploy no longer has; a reload picks up the new names. Once per
 * cooldown, so a chunk that is really broken reaches the error page instead of looping.
 */
export function shouldReloadForStaleChunk(
  storage: Pick<Storage, 'getItem' | 'setItem'> | null,
  now = Date.now()
): boolean {
  if (!storage) return false
  try {
    const last = Number.parseInt(storage.getItem(STALE_RELOAD_KEY) ?? '', 10)
    if (Number.isFinite(last) && now - last < STALE_RELOAD_COOLDOWN_MS) return false
    storage.setItem(STALE_RELOAD_KEY, String(now))
    return true
  } catch {
    return false
  }
}

function sessionStorageOrNull(): Storage | null {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

/**
 * Reloads once when Vite fails to load a lazy chunk (`vite:preloadError`), which happens
 * after a deploy. A page often asks for several chunks at once, so while the reload is on
 * its way the other failures are held back too, and none reaches the error page. A held
 * import resolves to `undefined`. Returns a function that removes the listener.
 */
export function installStaleChunkReload(): () => void {
  let reloadStartedAt = Number.NEGATIVE_INFINITY
  const onPreloadError = (event: Event) => {
    const now = Date.now()
    if (now - reloadStartedAt < STALE_RELOAD_COOLDOWN_MS) {
      event.preventDefault()
      return
    }
    if (shouldReloadForStaleChunk(sessionStorageOrNull(), now)) {
      reloadStartedAt = now
      event.preventDefault()
      window.location.reload()
    }
  }
  window.addEventListener('vite:preloadError', onPreloadError)
  return () => window.removeEventListener('vite:preloadError', onPreloadError)
}
