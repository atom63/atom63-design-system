import { mdxComponents } from '@atom63/mdx'

import { getComponentSpecDoc } from '../lib/component-spec-sources'

const H2 = mdxComponents.h2
const H3 = mdxComponents.h3
const P = mdxComponents.p
const Ul = mdxComponents.ul
const Li = mdxComponents.li
const Code = mdxComponents.code
const Strong = mdxComponents.strong
const Table = mdxComponents.table
const Thead = mdxComponents.thead
const Tbody = mdxComponents.tbody
const Tr = mdxComponents.tr
const Th = mdxComponents.th
const Td = mdxComponents.td

/**
 * The component's design spec, generated from packages/design: what it is for, its parts, its
 * states in precedence order, what each behavior promises, and its motion. Every component page
 * shows it, so a designer can read the decisions without opening the JSON.
 */
export function ComponentSpecSection({ componentSlug }: { componentSlug: string }) {
  const spec = getComponentSpecDoc(componentSlug)
  if (!spec) {
    return null
  }

  return (
    <>
      <H2 id="design-spec">Design spec</H2>
      <P>{spec.intent}</P>
      {spec.composes ? (
        <P>
          Composes <Code>{spec.composes}</Code>: it is drawn from that component&apos;s recipe, and
          from a recipe of its own for anything that one does not draw.
        </P>
      ) : null}

      <H3 id="spec-anatomy">Anatomy</H3>
      <Table>
        <Thead>
          <Tr>
            <Th>Part</Th>
            <Th>Shown</Th>
            <Th>Role</Th>
          </Tr>
        </Thead>
        <Tbody>
          {spec.anatomy.map(part => (
            <Tr key={part.name}>
              <Td>
                <Code>{part.name}</Code>
              </Td>
              <Td>{part.presence}</Td>
              <Td className="whitespace-normal">{part.role}</Td>
            </Tr>
          ))}
        </Tbody>
      </Table>

      <H3 id="spec-states">States</H3>
      <P>Listed by precedence: when two hold at once, the one higher in the list is drawn.</P>
      <Table>
        <Thead>
          <Tr>
            <Th>State</Th>
            <Th>Drawn by</Th>
            <Th>What it shows</Th>
          </Tr>
        </Thead>
        <Tbody>
          {spec.states.map(state => (
            <Tr key={state.name}>
              <Td>
                <Code>{state.name}</Code>
              </Td>
              <Td>{state.drawn}</Td>
              <Td className="whitespace-normal">{state.description}</Td>
            </Tr>
          ))}
        </Tbody>
      </Table>

      <H3 id="spec-behavior">Behavior</H3>
      <Ul>
        {spec.behavior.map(behavior => (
          <Li key={behavior.name}>
            <Strong>{behavior.name}</Strong>: {behavior.description}
            {behavior.outcomes.length > 0 ? (
              <Ul>
                {behavior.outcomes.map(outcome => (
                  <Li key={outcome.name}>
                    {outcome.description}
                    {outcome.kind === 'accessibility' ? ' (accessibility)' : null}
                  </Li>
                ))}
              </Ul>
            ) : null}
          </Li>
        ))}
      </Ul>

      <H3 id="spec-motion">Motion</H3>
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
                <Strong>{row.name}</Strong>: {row.description}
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
