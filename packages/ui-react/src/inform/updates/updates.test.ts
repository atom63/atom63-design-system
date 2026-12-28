import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { buildManifest, defaultBuildId } from '../vite'
import { installStaleChunkReload, shouldReloadForStaleChunk } from './stale-chunk-reload'
import { fetchLiveBuildId, watchForUpdates } from './watch-for-updates'

const respond = (body: unknown, ok = true) =>
  vi.fn(async () => ({ ok, json: async () => body }) as Response)

describe('fetchLiveBuildId', () => {
  it('reads the build id past the cache', async () => {
    const fetcher = respond({ buildId: 'abc' })
    expect(await fetchLiveBuildId('/build-manifest.json', fetcher)).toBe('abc')
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toMatch(/^\/build-manifest\.json\?t=\d+$/)
    expect(init.cache).toBe('no-store')
  })

  it('never reports an update from a failed or malformed fetch', async () => {
    expect(await fetchLiveBuildId(undefined, respond({ buildId: 'abc' }, false))).toBeNull()
    expect(await fetchLiveBuildId(undefined, respond({ id: 'abc' }))).toBeNull()
    expect(await fetchLiveBuildId(undefined, respond({ buildId: '' }))).toBeNull()
    expect(await fetchLiveBuildId(undefined, respond(null))).toBeNull()
    const failing = vi.fn(async () => {
      throw new Error('offline')
    })
    expect(await fetchLiveBuildId(undefined, failing)).toBeNull()
  })
})

describe('watchForUpdates', () => {
  let hidden = false
  beforeEach(() => {
    vi.useFakeTimers()
    hidden = false
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() =>
      hidden ? 'hidden' : 'visible'
    )
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('checks after load and on the interval, and reports a new deploy once', async () => {
    const fetcher = respond({ buildId: 'v1' })
    const onUpdate = vi.fn()
    const stop = watchForUpdates({ buildId: 'v1', onUpdate, fetcher, intervalMs: 1000 })
    await vi.advanceTimersByTimeAsync(2000)
    // The interval at 1 s and 2 s, and the first check at 2 s.
    expect(fetcher).toHaveBeenCalledTimes(3)
    expect(onUpdate).not.toHaveBeenCalled()
    fetcher.mockImplementation(
      async () => ({ ok: true, json: async () => ({ buildId: 'v2' }) }) as Response
    )
    await vi.advanceTimersByTimeAsync(1000)
    expect(onUpdate).toHaveBeenCalledWith('v2')
    await vi.advanceTimersByTimeAsync(5000)
    expect(onUpdate).toHaveBeenCalledTimes(1)
    stop()
  })

  it('reports each later deploy once, and says nothing about a rollback', async () => {
    let live = 'v1'
    const fetcher = vi.fn(
      async () => ({ ok: true, json: async () => ({ buildId: live }) }) as Response
    )
    const onUpdate = vi.fn()
    const stop = watchForUpdates({ buildId: 'v1', onUpdate, fetcher, intervalMs: 1000 })
    for (live of ['v1', 'v2', 'v2', 'v3', 'v2', 'v1', 'v3', 'v4']) {
      await vi.advanceTimersByTimeAsync(1000)
    }
    expect(onUpdate.mock.calls).toEqual([['v2'], ['v3'], ['v4']])
    stop()
  })

  it('does not poll a hidden tab, and checks when it is shown again', async () => {
    hidden = true
    const fetcher = respond({ buildId: 'v2' })
    const onUpdate = vi.fn()
    const stop = watchForUpdates({ buildId: 'v1', onUpdate, fetcher, intervalMs: 1000 })
    await vi.advanceTimersByTimeAsync(10_000)
    expect(fetcher).not.toHaveBeenCalled()
    hidden = false
    document.dispatchEvent(new Event('visibilitychange'))
    await vi.advanceTimersByTimeAsync(0)
    expect(onUpdate).toHaveBeenCalledWith('v2')
    stop()
  })

  it('stops when disposed', async () => {
    const fetcher = respond({ buildId: 'v2' })
    const onUpdate = vi.fn()
    watchForUpdates({ buildId: 'v1', onUpdate, fetcher })()
    await vi.advanceTimersByTimeAsync(10 * 60 * 1000)
    expect(fetcher).not.toHaveBeenCalled()
  })
})

describe('shouldReloadForStaleChunk', () => {
  const memory = () => {
    const values = new Map<string, string>()
    return {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
    }
  }

  it('reloads once per cooldown', () => {
    const storage = memory()
    expect(shouldReloadForStaleChunk(storage, 1000)).toBe(true)
    expect(shouldReloadForStaleChunk(storage, 5000)).toBe(false)
    expect(shouldReloadForStaleChunk(storage, 12_000)).toBe(true)
  })

  it('never reloads without storage to remember the last reload', () => {
    expect(shouldReloadForStaleChunk(null)).toBe(false)
  })
})

describe('buildManifest', () => {
  it('prefers the commit, so redeploying one commit does not prompt', () => {
    expect(defaultBuildId({ VERCEL_GIT_COMMIT_SHA: '0123456789abcdef' })).toBe('0123456789ab')
    expect(defaultBuildId({ GITHUB_SHA: 'fedcba9876543210' })).toBe('fedcba987654')
    expect(defaultBuildId({})).toMatch(/^[0-9a-z]+$/)
  })

  it('defines the id for the client and writes the manifest', () => {
    const plugin = buildManifest({ buildId: 'v7' })
    expect(plugin.config().define).toEqual({ 'import.meta.env.A63_BUILD_ID': '"v7"' })
    const emitFile = vi.fn()
    plugin.generateBundle.call({ emitFile })
    expect(emitFile).toHaveBeenCalledWith({
      type: 'asset',
      fileName: 'build-manifest.json',
      source: '{"buildId":"v7"}',
    })
  })
})

describe('installStaleChunkReload', () => {
  const failChunk = () => {
    const event = new Event('vite:preloadError', { cancelable: true })
    window.dispatchEvent(event)
    return event.defaultPrevented
  }
  let uninstall = () => {}

  beforeEach(() => {
    vi.useFakeTimers()
    window.sessionStorage.clear()
    // jsdom does not navigate; it reports the reload on its virtual console.
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => {
    uninstall()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('holds back every chunk that fails while the reload is on its way', () => {
    uninstall = installStaleChunkReload()
    expect([failChunk(), failChunk(), failChunk()]).toEqual([true, true, true])
  })

  it('lets a chunk that still fails after the reload reach the error page', () => {
    uninstall = installStaleChunkReload()
    failChunk()
    uninstall()
    // The reloaded page installs its own listener; only the session storage carries over.
    uninstall = installStaleChunkReload()
    expect(failChunk()).toBe(false)
  })
})
