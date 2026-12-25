import { mdxComponents } from '@atom63/mdx'
import { useMemo, useState } from 'react'
import type { ComponentSpecDoc } from '../lib/component-spec'
import { AnatomyFigure } from './figures/anatomy-figure'
import { FigureBoundary } from './figures/figure-boundary'
import { hasFigures } from './figures/figure-data'
import type { ComponentFigures } from './figures/figure-types'
import { useFigures } from './figures/use-figures'

const Code = mdxComponents.code

type Anatomy = ComponentSpecDoc['anatomy']

/** Each part's number, in the spec's order; a part no still shows has none. */
function partNumbers(anatomy: Anatomy, parts: ComponentFigures['parts']): Map<string, number> {
  const shown = anatomy.filter(part => parts?.[part.name] !== null)
  return new Map(shown.map((part, index) => [part.name, index + 1]))
}

function PartList({
  active,
  anatomy,
  numbers,
  onActiveChange,
}: {
  active: string | null
  anatomy: Anatomy
  numbers: Map<string, number>
  onActiveChange: (part: string | null) => void
}) {
  return (
    <ol className="docs-anatomy-list">
      {anatomy.map(part => (
        <li
          data-active={part.name === active || undefined}
          key={part.name}
          onPointerEnter={() => onActiveChange(part.name)}
          onPointerLeave={() => onActiveChange(null)}
        >
          <span
            aria-hidden
            className="docs-anatomy-number"
            data-off-figure={numbers.has(part.name) ? undefined : ''}
          >
            {numbers.get(part.name)}
          </span>
          <div>
            <p className="docs-anatomy-name">
              <Code>{part.name}</Code>
              {part.presence === 'Always' ? null : <span>{part.presence}</span>}
              {numbers.has(part.name) ? null : <span>Not in the figure</span>}
            </p>
            <p className="docs-anatomy-role">{part.role}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

/** The parts, drawn. Pointing at a part, in the figure or the list, marks it in both. */
function DrawnAnatomy({ anatomy, slug }: { anatomy: Anatomy; slug: string }) {
  const [active, setActive] = useState<string | null>(null)
  const loaded = useFigures(slug)
  const numbers = useMemo(
    () => partNumbers(anatomy, loaded?.figures.parts),
    [anatomy, loaded?.figures.parts]
  )
  return (
    <>
      {loaded ? (
        <AnatomyFigure
          active={active}
          loaded={loaded}
          numbers={numbers}
          onActiveChange={setActive}
          slug={slug}
        />
      ) : null}
      <PartList anatomy={anatomy} active={active} numbers={numbers} onActiveChange={setActive} />
    </>
  )
}

/** The component's parts: a figure with a numbered pin on each, and what each one is for. */
export function ComponentAnatomy({ anatomy, slug }: { anatomy: Anatomy; slug: string }) {
  const list = (
    <PartList
      active={null}
      anatomy={anatomy}
      numbers={partNumbers(anatomy, undefined)}
      onActiveChange={() => {}}
    />
  )
  return (
    <div className="not-prose @container my-6 grid grid-cols-1 gap-section">
      {hasFigures(slug) ? (
        <FigureBoundary fallback={list} key={slug}>
          <DrawnAnatomy anatomy={anatomy} slug={slug} />
        </FigureBoundary>
      ) : (
        list
      )}
    </div>
  )
}
