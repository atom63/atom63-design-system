import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Container } from './container'

const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), './page-layout.css'), 'utf8')
const rule = (selector: string) =>
  css.slice(css.indexOf(`${selector} {`), css.indexOf('}', css.indexOf(`${selector} {`)))

describe('Container', () => {
  it('pads inline by the page gutter, so it follows the phone form factor', () => {
    const { container } = render(
      <>
        <Container>All</Container>
        <Container padding="x">Inline</Container>
        <Container padding="none">None</Container>
      </>
    )
    const [all, inline, none] = container.querySelectorAll('[data-slot="container"]')
    // The page-layout recipe pads each by its data-padding.
    expect(all).toHaveAttribute('data-padding', 'all')
    expect(inline).toHaveAttribute('data-padding', 'x')
    expect(none).toHaveAttribute('data-padding', 'none')
    expect(rule(".a63-Container[data-padding='all']")).toContain(
      'padding-inline: var(--a63-page-gutter)'
    )
    expect(rule(".a63-Container[data-padding='all']")).toContain('padding-block:')
    expect(rule(".a63-Container[data-padding='x']")).toContain(
      'padding-inline: var(--a63-page-gutter)'
    )
    expect(rule(".a63-Container[data-padding='x']")).not.toContain('padding-block')
    expect(rule(".a63-Container[data-padding='none']")).toContain('padding: 0')
  })
})
