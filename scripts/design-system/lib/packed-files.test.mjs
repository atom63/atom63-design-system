import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { sourceOnlyFiles } from './packed-files.mjs'

const files = text => path => text[path] ?? ''

describe('sourceOnlyFiles', () => {
  it('flags the files that only the source tree needs', () => {
    const paths = [
      'src/components/button/button.css',
      'src/components/button/button.native.css',
      'src/components/button/button.binding.json',
      'src/components/button/button.stories.tsx',
      'src/tokens/density.browser.test.ts',
    ]
    assert.deepEqual(
      sourceOnlyFiles(paths, files({})).map(({ path }) => path),
      paths.slice(1)
    )
  })

  it('passes what a consumer imports, and native sources with no generated sibling', () => {
    const paths = [
      'tokens/contracts/menu.native.css',
      'src/contracts/menu.css',
      'src/contracts/menu.native.css',
      'src/themes/aqua.css',
      'src/themes/aqua.native.css',
      'dist/index.js',
      'package.json',
    ]
    const text = {
      'src/contracts/menu.css': "@import './menu.native.css' layer(a63.tokens);",
      'src/themes/aqua.css': '@import "../themes/aqua.native.css";',
    }
    assert.deepEqual(sourceOnlyFiles(paths, files(text)), [])
  })
})
