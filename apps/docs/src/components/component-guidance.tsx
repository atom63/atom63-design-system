import { mdxComponents } from '@atom63/mdx'

import { componentCatalogItems } from '../lib/component-catalog'
import {
  componentAxisGuidanceHeading,
  componentAxisGuidanceHeadingId,
  componentAxisGuidanceRows,
  componentWhenNotRows,
} from '../lib/component-docs'
import { SpecText } from './spec-text'

const H2 = mdxComponents.h2
const P = mdxComponents.p
const A = mdxComponents.a
const Ul = mdxComponents.ul
const Li = mdxComponents.li
const Code = mdxComponents.code
const Table = mdxComponents.table
const Thead = mdxComponents.thead
const Tbody = mdxComponents.tbody
const Tr = mdxComponents.tr
const Th = mdxComponents.th
const Td = mdxComponents.td

/**
 * The "Variants, sizes and states" heading and one row per variant, size and state, read from the
 * component catalog's `axisGuidance`. Renders nothing when the component has no guidance.
 */
export function ComponentGuidanceSection({ slug }: { slug: string }) {
  const rows = componentAxisGuidanceRows(slug)
  if (rows.length === 0) {
    return null
  }

  return (
    <>
      <H2 id={componentAxisGuidanceHeadingId}>{componentAxisGuidanceHeading}</H2>
      <Table>
        <Thead>
          <Tr>
            <Th>Axis</Th>
            <Th>Value</Th>
            <Th>Guidance</Th>
          </Tr>
        </Thead>
        <Tbody>
          {rows.map(row => (
            <Tr key={`${row.axis}-${row.value}`}>
              <Td>{row.label}</Td>
              <Td>
                <Code>{row.value}</Code>
              </Td>
              <Td className="whitespace-normal">
                <SpecText>{row.text}</SpecText>
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </>
  )
}

/**
 * When to use the component, then the situations it does not fit with what to use there, from its
 * spec's `usage`. It sits under a page's "When to use" heading.
 */
export function ComponentUsage({ slug }: { slug: string }) {
  const usage = componentCatalogItems.find(item => item.slug === slug)?.usage
  if (!usage) {
    return null
  }

  return (
    <>
      <P>
        <SpecText>{usage}</SpecText>
      </P>
      <Table>
        <Thead>
          <Tr>
            <Th>Not for</Th>
            <Th>Use instead</Th>
          </Tr>
        </Thead>
        <Tbody>
          {componentWhenNotRows(slug).map(row => (
            <Tr key={row.case}>
              <Td className="whitespace-normal">
                <SpecText>{row.case}</SpecText>
              </Td>
              <Td className="whitespace-normal">
                {row.path ? <A href={row.path}>{row.instead}</A> : row.instead}
              </Td>
            </Tr>
          ))}
        </Tbody>
      </Table>
    </>
  )
}

/** How to use the component well, one instruction a line, under a page's "Guidance" heading. */
export function ComponentGuidanceList({ slug }: { slug: string }) {
  const guidance = componentCatalogItems.find(item => item.slug === slug)?.guidance ?? []
  return (
    <Ul>
      {guidance.map(line => (
        <Li key={line}>
          <SpecText>{line}</SpecText>
        </Li>
      ))}
    </Ul>
  )
}
