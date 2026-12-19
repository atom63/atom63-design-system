/**
 * One baseline per picture. Two committed visual baselines with the same bytes mean two stories
 * draw the same pixels: either one of them does not show what its name says (a closed menu, an
 * unopened viewer, a state the capture cannot reach) or it repeats another story. Each pair is
 * fixed in the story, by showing the state or by tagging the story `no-visual`, never by keeping
 * both captures.
 */
import { createHash } from 'node:crypto'

/**
 * @param {{ path: string, bytes: Uint8Array }[]} files baseline images
 * @returns {string[][]} groups of two or more paths with identical bytes, sorted
 */
export function identicalBaselines(files) {
  const byHash = new Map()
  for (const { path, bytes } of files) {
    const hash = createHash('sha256').update(bytes).digest('hex')
    byHash.set(hash, [...(byHash.get(hash) ?? []), path])
  }
  return [...byHash.values()]
    .filter(paths => paths.length > 1)
    .map(paths => paths.sort())
    .sort((a, b) => a[0].localeCompare(b[0]))
}
