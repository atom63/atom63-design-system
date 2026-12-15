import { type ComponentSpecDoc, type ComponentSpecSource, componentSpecDoc } from './component-spec'

const specSources = import.meta.glob<ComponentSpecSource>(
  '../../../../packages/design/components/*/component.json',
  { eager: true, import: 'default' }
)

const specs = new Map(Object.values(specSources).map(spec => [spec.component, spec]))

export function getComponentSpecSource(slug: string): ComponentSpecSource | undefined {
  return specs.get(slug)
}

export function getComponentSpecDoc(slug: string): ComponentSpecDoc | null {
  const spec = specs.get(slug)
  return spec ? componentSpecDoc(spec) : null
}

/** The components with a spec. */
export function componentSpecSlugs(): string[] {
  return [...specs.keys()].sort()
}
