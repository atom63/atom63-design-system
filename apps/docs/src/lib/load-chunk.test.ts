import { describe, expect, it } from 'vitest'
import { loadChunk } from './load-chunk'

describe('loadChunk', () => {
  it('passes the module through, and a failure the reload did not hold back', async () => {
    await expect(loadChunk(async () => ({ default: 'page' }))).resolves.toEqual({ default: 'page' })
    await expect(loadChunk(() => Promise.reject(new Error('gone')))).rejects.toThrow('gone')
  })

  it('stays pending for a chunk held back by the stale-chunk reload', async () => {
    const held = loadChunk(async () => undefined).then(() => 'settled')
    const later = new Promise(resolve => setTimeout(resolve, 20, 'waiting'))
    await expect(Promise.race([held, later])).resolves.toBe('waiting')
  })
})
