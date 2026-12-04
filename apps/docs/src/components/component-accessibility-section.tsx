import { mdxComponents } from '@atom63/mdx'

import {
  componentAccessibilityHeading,
  getComponentAccessibilityDoc,
} from '../lib/component-accessibility'

const A = mdxComponents.a
const H2 = mdxComponents.h2
const P = mdxComponents.p
const Ul = mdxComponents.ul
const Li = mdxComponents.li
const Code = mdxComponents.code
const Table = mdxComponents.table
const Thead = mdxComponents.thead
const Tbody = mdxComponents.tbody
const Tr = mdxComponents.tr
const Th = mdxComponents.th
const Td = mdxComponents.td

/** The keys a component answers and what a screen reader gets from it. */
export function ComponentAccessibilitySection({ componentSlug }: { componentSlug: string }) {
  const doc = getComponentAccessibilityDoc(componentSlug)
  if (!doc) {
    return null
  }

  return (
    <>
      <H2 id="accessibility">{componentAccessibilityHeading}</H2>
      {doc.pattern ? (
        <P>
          Follows the <A href={doc.pattern.source}>{doc.pattern.name}</A> pattern; the Storybook{' '}
          <Code>a11y</Code> tests press these keys against the component&apos;s stories.
        </P>
      ) : (
        <P>Recorded from the component&apos;s stories; no pattern contract checks it yet.</P>
      )}
      {doc.keyboard.length > 0 ? (
        <Table>
          <Thead>
            <Tr>
              <Th>Key</Th>
              <Th>Result</Th>
            </Tr>
          </Thead>
          <Tbody>
            {doc.keyboard.map(row => (
              <Tr key={`${row.key}:${row.result}`}>
                <Td>
                  {row.key}
                  {row.optional ? ' (optional)' : null}
                </Td>
                <Td className="whitespace-normal">{row.result}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      ) : null}
      {doc.screenReader.length > 0 ? (
        <Ul>
          {doc.screenReader.map(item => (
            <Li key={item}>{item}</Li>
          ))}
        </Ul>
      ) : null}
    </>
  )
}
