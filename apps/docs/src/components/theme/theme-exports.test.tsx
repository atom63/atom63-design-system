import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it, vi } from 'vitest'
import { themeScreens } from './specimens/screens'
import { themeExportOmissions, themeSpecimenSets } from './theme-specimens'

/*
 * A spec names a component; this looks at what the packages really export. It renders every
 * specimen and records each component React is asked to draw, so a part no row uses fails here,
 * with or without a spec.
 */
const { drawn, recording } = vi.hoisted(() => {
  const drawn = new Set<unknown>()
  const recording = (runtime: Record<string, unknown>) =>
    Object.fromEntries(
      Object.entries(runtime).map(([name, value]) => [
        name,
        typeof value === 'function'
          ? (type: unknown, ...rest: unknown[]) => {
              drawn.add(type)
              return (value as (...args: unknown[]) => unknown)(type, ...rest)
            }
          : value,
      ])
    )
  return { drawn, recording }
})
vi.mock('react/jsx-runtime', async original => recording(await original()))
vi.mock('react/jsx-dev-runtime', async original => recording(await original()))
// Vitest has no MDX plugin here; the prose draws HTML elements only.
vi.mock('./specimens/prose.mdx', () => ({ default: () => null }))

type Manifest = {
  exports?: Record<string, string | { '@atom63/source'?: string; import?: string }>
  name: string
  private?: boolean
}
const manifests = import.meta.glob<Manifest>('../../../../../packages/*/package.json', {
  eager: true,
  import: 'default',
})
const sources = import.meta.glob<Record<string, unknown>>([
  '../../../../../packages/*/src/**/*.{ts,tsx}',
  '!**/*.{test,stories}.{ts,tsx}',
])

/** What jsdom leaves out and a specimen calls. None of them has to do anything. */
function stubBrowser() {
  class Observer {
    disconnect() {}
    observe() {}
    takeRecords() {
      return []
    }
    unobserve() {}
  }
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  vi.stubGlobal('IntersectionObserver', Observer)
  vi.stubGlobal('ResizeObserver', Observer)
  vi.stubGlobal('matchMedia', (media: string) => ({
    addEventListener() {},
    addListener() {},
    matches: false,
    media,
    removeEventListener() {},
    removeListener() {},
  }))
  Element.prototype.getAnimations ??= () => []
  Element.prototype.scrollIntoView ??= () => {}
  document.elementFromPoint ??= () => null
}

/** A React component by shape: a capitalised function, or a memo, forwardRef or lazy object. */
function isComponent(name: string, value: unknown) {
  if (!/^[A-Z][a-z]/.test(name)) return false
  if (typeof value === 'function') return !(value.prototype instanceof Error)
  if (typeof value !== 'object' || value === null || !('$$typeof' in value)) return false
  return value.$$typeof !== Symbol.for('react.context')
}

async function drawEverything() {
  const sets = await Promise.all(themeSpecimenSets.map(set => set.load()))
  const rows = [
    ...sets.flatMap(set => set.default.flatMap(group => group.specimens)),
    ...themeScreens.map(({ label, Screen }) => ({ label, Specimen: Screen })),
  ]
  const failures: string[] = []
  for (const { label, Specimen } of rows) {
    const host = document.body.appendChild(document.createElement('div'))
    const root = createRoot(host, {
      onUncaughtError: error => failures.push(`${label}: ${String(error)}`),
    })
    await act(async () => {
      root.render(createElement(Specimen))
      // Overlays mount once their container has.
      await new Promise(resolve => setTimeout(resolve, 20))
    })
    await act(async () => root.unmount())
    host.remove()
  }
  return failures
}

async function publicComponents() {
  const found = new Map<unknown, string>()
  for (const [path, manifest] of Object.entries(manifests)) {
    if (manifest.private) continue
    for (const [entry, target] of Object.entries(manifest.exports ?? {})) {
      if (typeof target === 'string' || !target['@atom63/source']) continue
      const load = sources[path.replace('package.json', target['@atom63/source'].slice(2))]
      if (!load) continue
      for (const [name, value] of Object.entries(await load())) {
        if (isComponent(name, value) && !found.has(value))
          found.set(value, `${manifest.name}${entry.slice(1)} ${name}`)
      }
    }
  }
  return found
}

describe('theme review page', () => {
  it('draws every component the packages export', { timeout: 120_000 }, async () => {
    stubBrowser()
    expect(await drawEverything(), 'a specimen threw').toEqual([])

    const components = await publicComponents()
    expect(components.size).toBeGreaterThan(500)
    const omitted = Object.keys(themeExportOmissions)
    const nameOf = (label: string) => label.split(' ').at(-1) ?? label
    const missing = [...components]
      .filter(([component, label]) => !drawn.has(component) && !omitted.includes(nameOf(label)))
      .map(([, label]) => label)
    expect(missing, 'draw each in apps/docs/src/components/theme/specimens').toEqual([])

    const undrawn = [...components].filter(([component]) => !drawn.has(component))
    const names = undrawn.map(([, label]) => nameOf(label))
    expect(
      omitted.filter(name => !names.includes(name)),
      'drawn or gone: take it out of themeExportOmissions'
    ).toEqual([])
  })
})
