/** The homepage's 3D knob and switch. A picture stands in for them until they load. */
const OPTIONAL_CHUNK = /\/scene-[\w-]+\.js/

/**
 * Lets a chunk the page can do without fail quietly, where `installStaleChunkReload` would reload
 * the page for it. Listeners on `window` run in the order they were added, so call this first.
 * Safari's error names no file; there the page still reloads, once.
 */
export function ignoreOptionalChunkErrors(): () => void {
  const onPreloadError = (event: Event) => {
    const payload = 'payload' in event ? event.payload : undefined
    if (payload instanceof Error && OPTIONAL_CHUNK.test(payload.message)) {
      event.stopImmediatePropagation()
    }
  }
  window.addEventListener('vite:preloadError', onPreloadError)
  return () => window.removeEventListener('vite:preloadError', onPreloadError)
}
