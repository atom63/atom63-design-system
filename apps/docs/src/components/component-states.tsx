import { mdxComponents } from '@atom63/mdx'
import type { ReactNode } from 'react'
import type { ComponentSpecDoc } from '../lib/component-spec'
import { figureLabel, stateTarget } from '../lib/figure-selectors'
import { FigureBoundary } from './figures/figure-boundary'
import { hasFigures, type LoadedFigures } from './figures/figure-data'
import { StateStage } from './figures/states-figure'
import { useFigures } from './figures/use-figures'

const P = mdxComponents.p

type State = ComponentSpecDoc['states'][number]

/** The sample a state is drawn on, or null when only words can describe it. */
function stateSample({ binding, figures }: LoadedFigures, state: State): ReactNode | null {
  const sample = figures.states?.[state.name]
  if (sample !== undefined) return sample
  const forced = (stateTarget(binding, state.name)?.pseudo.length ?? 0) > 0
  return forced || state.isBase ? figures.base : null
}

function StateCaptions({ states }: { states: readonly State[] }) {
  return (
    <dl className="docs-state-words">
      {states.map(state => (
        <div key={state.name}>
          <dt>{figureLabel(state.name)}</dt>
          <dd>{state.description}</dd>
        </div>
      ))}
    </dl>
  )
}

function DrawnStates({ slug, states }: { slug: string; states: readonly State[] }) {
  const loaded = useFigures(slug)
  if (!loaded) return <StateCaptions states={states} />

  const samples = states.map(state => ({ sample: stateSample(loaded, state), state }))
  const drawn = samples.filter(({ sample }) => sample !== null)
  const described = samples.filter(({ sample }) => sample === null).map(({ state }) => state)

  return (
    <>
      <div className="docs-state-grid" data-layout={loaded.figures.stateLayout ?? 'grid'}>
        {drawn.map(({ sample, state }) => (
          <figure key={state.name}>
            <StateStage binding={loaded.binding} name={state.name}>
              {sample}
            </StateStage>
            <figcaption>
              <strong>{figureLabel(state.name)}</strong>
              <span>{state.description}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {described.length > 0 ? <StateCaptions states={described} /> : null}
    </>
  )
}

/** Every state of the component's spec, drawn by its own stylesheet, the weakest first. */
export function ComponentStates({ slug, states }: { slug: string; states: readonly State[] }) {
  const ordered = [...states].reverse()
  return (
    <>
      {states.length > 1 ? (
        <P>When two hold at once, the later one in this list is drawn over the earlier one.</P>
      ) : null}
      <div className="not-prose @container my-6 grid grid-cols-1 gap-section">
        {hasFigures(slug) ? (
          <FigureBoundary fallback={<StateCaptions states={ordered} />} key={slug}>
            <DrawnStates slug={slug} states={ordered} />
          </FigureBoundary>
        ) : (
          <StateCaptions states={ordered} />
        )}
      </div>
    </>
  )
}
