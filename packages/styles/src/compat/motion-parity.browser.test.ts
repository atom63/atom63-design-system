/**
 * Motion parity: a shadcn host that loads only compat/a63-from-shadcn.css moves exactly as the
 * full stylesheet does, at rest and under prefers-reduced-motion.
 *
 * The bridge used to write its motion tokens as flat values, by hand; it now takes them from the
 * foundation (packages/design/compat/a63-from-shadcn.json), and this test keeps holding it to
 * that. #740 found it missing a duration
 * that Progress began to read; the reduced-motion block had drifted the same way, leaving
 * `--a63-motion-duration-normal` moving at 250ms where the full stylesheet stops it, and stopping
 * `--a63-motion-duration-fast`, which the full stylesheet keeps. This test resolves every motion
 * token the bridge defines in a document with the bridge alone and compares it with the same
 * token under the full stylesheet, in both media conditions; and it checks that under reduced
 * motion every duration the full stylesheet keeps above zero is one it keeps on purpose.
 */
import { afterAll, describe, expect, it } from 'vitest'
import { cdp } from 'vitest/browser'

import '../test/apply-styles'
import bridgeCss from './a63-from-shadcn.css?inline'

/** Durations that stay above zero under reduced motion: colour and opacity feedback, not movement. */
const KEPT_UNDER_REDUCED_MOTION = new Set(['--a63-motion-duration-fast'])

const motionNames = [
  ...bridgeCss.matchAll(/(--a63-(?:motion-[\w-]+|control-feedback-[\w-]+))\s*:/g),
]
  .map(([, name]) => name as string)
  .filter((name, index, all) => all.indexOf(name) === index)
  .sort()

async function bridgeDocument(): Promise<Document> {
  const frame = document.createElement('iframe')
  frame.srcdoc = `<!doctype html><html><head><style>${bridgeCss}</style></head><body></body></html>`
  const loaded = new Promise(resolve => frame.addEventListener('load', resolve, { once: true }))
  document.body.append(frame)
  await loaded
  const doc = frame.contentDocument
  if (!doc) throw new Error('the bridge frame has no document')
  return doc
}

/** A token's value as the browser resolves it on an element (`var()` chains followed). */
function resolved(doc: Document, name: string): string {
  const probe = doc.createElement('div')
  probe.style.setProperty('--probe', `var(${name})`)
  doc.body.append(probe)
  const value = getComputedStyle(probe).getPropertyValue('--probe').trim()
  probe.remove()
  return value
}

/** Seconds and milliseconds as one unit, so `0s` and `0ms` compare equal. */
const normalise = (value: string): string =>
  value
    .replace(/(-?[\d.]+)s\b/g, (_, n: string) => `${Number(n) * 1000}ms`)
    .replace(/\s+/g, ' ')
    .replace(/,\s*/g, ', ')

const reducedMotion = (reduce: boolean) =>
  cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }],
  })

afterAll(async () => {
  await reducedMotion(false)
  document.body.replaceChildren()
})

describe('motion tokens in the shadcn bridge', () => {
  it('reads the motion tokens the bridge defines', () => {
    expect(motionNames.length).toBeGreaterThan(10)
  })

  for (const reduce of [false, true])
    it(`match the full stylesheet ${reduce ? 'under reduced motion' : 'at rest'}`, async () => {
      await reducedMotion(reduce)
      const bridge = await bridgeDocument()
      const drift = motionNames.flatMap(name => {
        const native = normalise(resolved(document, name))
        const flat = normalise(resolved(bridge, name))
        return native === flat
          ? []
          : [`${name}: bridge ${flat || '(empty)'}, stylesheet ${native || '(empty)'}`]
      })
      expect(drift, 'edit packages/styles/src/compat/a63-from-shadcn.css').toEqual([])
    })
})

describe('reduced motion in the full stylesheet', () => {
  it('stops every public duration but the feedback ones it keeps on purpose', async () => {
    await reducedMotion(true)
    const styles = [...document.styleSheets].flatMap(sheet => {
      try {
        return [...sheet.cssRules].map(rule => rule.cssText)
      } catch {
        return []
      }
    })
    const durations = [
      ...new Set(styles.join('\n').match(/--a63-motion-[\w-]*duration[\w-]*(?=\s*:)/g) ?? []),
    ].sort()
    expect(durations.length).toBeGreaterThan(5)
    const moving = durations.filter(name => {
      const value = normalise(resolved(document, name))
      return value !== '' && value !== '0ms' && !KEPT_UNDER_REDUCED_MOTION.has(name)
    })
    expect(moving.map(name => `${name}: ${resolved(document, name)}`)).toEqual([])
  })
})
