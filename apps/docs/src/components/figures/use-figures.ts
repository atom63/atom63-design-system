import { use } from 'react'
import { loadChunk } from '../../lib/load-chunk'
import { type LoadedFigures, loadFigures } from './figure-data'

const loaded = new Map<string, Promise<LoadedFigures | null>>()

/** The component's figures; suspends while its chunk loads. */
export function useFigures(slug: string): LoadedFigures | null {
  let promise = loaded.get(slug)
  if (!promise) {
    promise = loadChunk(async () => ({ value: await loadFigures(slug) })).then(({ value }) => value)
    loaded.set(slug, promise)
  }
  return use(promise)
}
