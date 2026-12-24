/**
 * Loads a page chunk, and keeps waiting when it is gone because of a deploy.
 * `installStaleChunkReload` (main.tsx) then reloads the page, and Vite resolves
 * the held import to `undefined`; reading a page from that would paint the
 * error page until the reload lands. Waiting keeps the current page instead.
 */
export async function loadChunk<T>(load: () => Promise<T>): Promise<T> {
  const module: T | undefined = await load()
  return module ?? new Promise<T>(() => {})
}
