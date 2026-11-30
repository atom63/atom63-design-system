import { describe, expect, it } from 'vitest'
import { withPrerenderedRoot } from './prerender.mjs'

const shell = '<html><head><title>t</title></head><body><div id="root"></div></body></html>'

describe('prerender', () => {
  it('fills the root, marks its route and moves hoisted styles into the head', () => {
    const page = withPrerenderedRoot(
      shell,
      '/components/component-button',
      '<style data-precedence="low" data-href="x">a{}</style><main>Button</main>'
    )
    expect(page).toContain('<style data-precedence="low" data-href="x">a{}</style></head>')
    expect(page).toContain(
      '<div id="root" data-prerendered="/components/component-button"><main>Button</main></div>'
    )
  })

  it('refuses a file that was already filled', () => {
    const page = withPrerenderedRoot(shell, '/', '<main>x</main>')
    expect(() => withPrerenderedRoot(page, '/', '<main>x</main>')).toThrow(/no empty #root/)
  })
})
