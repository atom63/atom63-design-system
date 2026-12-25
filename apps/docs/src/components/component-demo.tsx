import { DocExample } from '@atom63/mdx/blocks'
import { type ComponentType, lazy } from 'react'
import { loadChunk } from '../lib/load-chunk'
import { ShownDemo } from './figures/demo'
import { demoLoaders, loadFigures } from './figures/figure-data'

const previews = new Map<string, ComponentType>()

/** The component's demo (`src/demos/<name>.tsx`) with its own source in the Code tab. */
export function componentDemo(slug: string): ComponentType | null {
  const loaders = demoLoaders(slug)
  if (!loaders) return null
  const known = previews.get(slug)
  if (known) return known
  const Preview = lazy(async () => {
    const [{ default: Demo }, source, { loaded }] = await Promise.all([
      loadChunk(loaders.load),
      loadChunk(loaders.source),
      loadChunk(async () => ({ loaded: await loadFigures(slug) })),
    ])
    return {
      default: function ComponentDemo() {
        return (
          <DocExample className="my-0" code={source.trim()} wide>
            <div className="docs-demo-stage" data-component-preview-stage="">
              <ShownDemo Demo={Demo} open={loaded?.figures.open} />
            </div>
          </DocExample>
        )
      },
    }
  })
  previews.set(slug, Preview)
  return Preview
}
