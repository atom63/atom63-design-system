import { mdxComponents } from '@atom63/mdx'

import { figureLabel } from '../lib/figure-selectors'
import { ComponentAnatomy } from './component-anatomy'
import { ComponentStates } from './component-states'
import { getComponentSpecDoc } from '../lib/component-spec-sources'
import { SpecText } from './spec-text'

const H2 = mdxComponents.h2
const P = mdxComponents.p
const Ul = mdxComponents.ul
const Li = mdxComponents.li
const Code = mdxComponents.code
const Strong = mdxComponents.strong

/**
 * The component's design spec, read from packages/design: its parts and its states, both drawn, what each behavior promises, and its motion. Every component page
 * shows it, so a designer can read the decisions without opening the JSON.
 */
export function ComponentSpecSection({ componentSlug }: { componentSlug: string }) {
  const spec = getComponentSpecDoc(componentSlug)
  if (!spec) {
    return null
  }

  return (
    <>
      <H2 id="anatomy">Anatomy</H2>
      {spec.composes ? (
        <P>
          Composes <Code>{spec.composes}</Code>: it is drawn from that component&apos;s recipe, and
          from a recipe of its own for anything that one does not draw.
        </P>
      ) : null}
      <ComponentAnatomy anatomy={spec.anatomy} slug={componentSlug} />

      <H2 id="states">States</H2>
      <ComponentStates slug={componentSlug} states={spec.states} />

      <H2 id="behavior">Behavior</H2>
      <Ul>
        {spec.behavior.map(behavior => (
          <Li key={behavior.name}>
            <Strong>{figureLabel(behavior.name)}</Strong>:{' '}
            <SpecText>{behavior.description}</SpecText>
            {behavior.outcomes.length > 0 ? (
              <Ul>
                {behavior.outcomes.map(outcome => (
                  <Li key={outcome.name}>
                    <SpecText>{outcome.description}</SpecText>
                    {outcome.kind === 'accessibility' ? ' (accessibility)' : null}
                  </Li>
                ))}
              </Ul>
            ) : null}
          </Li>
        ))}
      </Ul>

      <H2 id="motion">Motion</H2>
      {spec.motion.kind === 'none' ? <P>Nothing on it animates.</P> : null}
      {spec.motion.kind === 'deferred' ? <P>Its motion is not specified yet.</P> : null}
      {spec.motion.kind === 'motion' ? (
        <>
          {spec.motion.drawnBy ? (
            <P>
              Drawn by <Code>{spec.motion.drawnBy}</Code>; the spec records what it does.
            </P>
          ) : null}
          <Ul>
            {spec.motion.rows.map(row => (
              <Li key={row.name}>
                <Strong>{figureLabel(row.name)}</Strong>: <SpecText>{row.description}</SpecText>
                <Ul>
                  <Li>
                    Duration <Code>{row.duration}</Code>, easing <Code>{row.easing}</Code>
                  </Li>
                  <Li>Reduced motion: {row.reducedMotion}</Li>
                </Ul>
              </Li>
            ))}
          </Ul>
        </>
      ) : null}
    </>
  )
}
