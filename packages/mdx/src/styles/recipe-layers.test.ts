/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * A recipe-generated sheet holds bare rules: its native structure has no `@layer` wrapper. Imported
 * without `layer(components)` those rules land outside every layer and beat the utilities a caller
 * passes in `className`, so every import of a generated sheet must name the layer.
 */
const stylesDir = import.meta.dirname
const imports = ['prose-recipes.css', 'block-recipes.css', 'foundation-recipes.css'].flatMap(file =>
  [...readFileSync(resolve(stylesDir, file), 'utf8').matchAll(/@import\s+'([^']+)'([^;]*);/g)].map(
    ([, target = '', rest = '']) => ({ file, target, rest })
  )
)

const generated = imports.filter(({ target }) => {
  const sheet = resolve(stylesDir, target)
  const name = sheet.replace(/\.css$/, '')
  return (
    existsSync(`${name}.binding.json`) || existsSync(resolve(dirname(sheet), `${name}.native.css`))
  )
})

describe('recipe sheet layers', () => {
  it('finds the generated sheets', () => {
    expect(generated.length).toBeGreaterThan(20)
  })

  it.each(generated.map(entry => [`${entry.file} → ${entry.target}`, entry] as const))(
    '%s imports into the components layer',
    (_label, { rest }) => {
      expect(rest).toContain('layer(components)')
    }
  )
})
