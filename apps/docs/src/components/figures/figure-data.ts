import type { ComponentType } from 'react'
import type { FigureBinding } from '../../lib/figure-selectors'
import { getComponentSpecSource } from '../../lib/component-spec-sources'
import type { ComponentFigures } from './figure-types'

/** A demo of an overlay takes its root's props; every other demo takes none. */
export type DemoComponent = ComponentType<Readonly<Record<string, unknown>>>

const demos = import.meta.glob<{ default: DemoComponent }>([
  '../../demos/*.tsx',
  '!../../demos/*.figures.tsx',
])
const demoSources = import.meta.glob<string>(['../../demos/*.tsx', '!../../demos/*.figures.tsx'], {
  import: 'default',
  query: '?raw',
})
const figures = import.meta.glob<{ figures: ComponentFigures }>('../../demos/*.figures.tsx')
const bindings = import.meta.glob<{ default: FigureBinding }>(
  '../../../../../packages/ui-react/src/**/*.binding.json'
)

export type LoadedFigures = { binding: FigureBinding; figures: ComponentFigures }

/** A component with no stylesheet of its own is found by its data-slots alone. */
const NO_BINDING: FigureBinding = { root: ':not(*)' }

function bindingFor(slug: string) {
  return Object.entries(bindings).find(([path]) => path.endsWith(`/${slug}.binding.json`))?.[1]
}

export function demoLoaders(slug: string) {
  const path = `../../demos/${slug}.tsx`
  if (!(path in demos)) return null
  return { load: demos[path], source: demoSources[path] }
}

export function hasFigures(slug: string): boolean {
  return `../../demos/${slug}.figures.tsx` in figures
}

export async function loadFigures(slug: string): Promise<LoadedFigures | null> {
  const load = figures[`../../demos/${slug}.figures.tsx`]
  if (!load) return null
  const composes = getComponentSpecSource(slug)?.composes
  const loadBinding = bindingFor(slug) ?? (composes ? bindingFor(composes) : undefined)
  const [module, binding] = await Promise.all([load(), loadBinding?.()])
  return { binding: binding?.default ?? NO_BINDING, figures: module.figures }
}
