import { mdxComponents } from '@atom63/mdx'
import { Fragment } from 'react'

const Code = mdxComponents.code

/** A sentence from a spec, with what it puts in backticks set as code. */
export function SpecText({ children }: { children: string }) {
  return children
    .split('`')
    .map((text, index) =>
      index % 2 === 1 ? <Code key={index}>{text}</Code> : <Fragment key={index}>{text}</Fragment>
    )
}
