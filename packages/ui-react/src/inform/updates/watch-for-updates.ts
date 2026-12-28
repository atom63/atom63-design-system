/** How often an open, visible tab asks whether a newer deploy is live. */
export const UPDATE_CHECK_INTERVAL_MS = 5 * 60 * 1000

/** The file the `buildManifest` Vite plugin writes beside the app. */
export const BUILD_MANIFEST_PATH = '/build-manifest.json'

/**
 * The build id of the deploy that is live now, read from the build manifest past every
 * cache. Null when the file is missing or malformed, or the network fails: a failed check
 * never counts as an update.
 */
export async function fetchLiveBuildId(
  url: string = BUILD_MANIFEST_PATH,
  fetcher: typeof fetch = fetch
): Promise<string | null> {
  try {
    const separator = url.includes('?') ? '&' : '?'
    const response = await fetcher(`${url}${separator}t=${Date.now()}`, { cache: 'no-store' })
    if (!response.ok) return null
    const manifest: unknown = await response.json()
    if (typeof manifest !== 'object' || manifest === null || !('buildId' in manifest)) return null
    const { buildId } = manifest
    return typeof buildId === 'string' && buildId !== '' ? buildId : null
  } catch {
    return null
  }
}

export interface WatchForUpdatesOptions {
  /** The build id this tab loaded: `import.meta.env.A63_BUILD_ID` with the `buildManifest` plugin. */
  buildId: string
  /**
   * Called with the live build id when a different deploy is live: once for each deploy, so
   * a reader who put one off hears about the next.
   */
  onUpdate: (liveBuildId: string) => void
  /** How often a visible tab checks. Default five minutes. */
  intervalMs?: number
  /** How long after the call the first check waits, so it never competes with the first paint. Default 2 s. */
  firstCheckMs?: number
  /** Where the manifest is served. Default `/build-manifest.json`. */
  manifestUrl?: string
  /** For tests: the fetch to use. */
  fetcher?: typeof fetch
}

/**
 * Watches for a newer deploy: shortly after the call, on an interval while the tab is
 * visible, and again whenever the tab is shown. A hidden tab never polls. It reports each
 * new deploy once and keeps watching for the next. Returns a function that stops watching.
 */
export function watchForUpdates({
  buildId,
  onUpdate,
  intervalMs = UPDATE_CHECK_INTERVAL_MS,
  firstCheckMs = 2000,
  manifestUrl = BUILD_MANIFEST_PATH,
  fetcher,
}: WatchForUpdatesOptions): () => void {
  let stopped = false
  let checking = false
  // The build this tab runs and those already reported: a rollback to one says nothing.
  const known = new Set([buildId])

  const stop = () => {
    stopped = true
    window.clearTimeout(firstCheck)
    window.clearInterval(interval)
    document.removeEventListener('visibilitychange', onVisibilityChange)
  }

  const check = async () => {
    if (stopped || checking || document.hidden) return
    checking = true
    const live = await fetchLiveBuildId(manifestUrl, fetcher)
    checking = false
    if (stopped || live === null || known.has(live)) return
    known.add(live)
    onUpdate(live)
  }

  function onVisibilityChange() {
    if (document.visibilityState === 'visible') void check()
  }

  const firstCheck = window.setTimeout(() => void check(), firstCheckMs)
  const interval = window.setInterval(() => void check(), intervalMs)
  document.addEventListener('visibilitychange', onVisibilityChange)
  return stop
}
