import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { it } from 'node:test'
import { fileURLToPath } from 'node:url'

/**
 * An assistant has no icon of its own here: a stock sparkle, wand or robot looks cheap and says
 * nothing. Its replies are plain text, or carry a mark the product owns.
 */
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const stock = /^(Sparkles?|Bot|BotMessageSquare|BrainCircuit|Wand|Wand2|WandSparkles)(Icon)?$/

it('draws no stock AI icon in the system, its docs or its starters', () => {
  const files = globSync(
    ['packages/*/{src,starter}/**/*.{ts,tsx}', 'apps/*/src/**/*.{ts,tsx,mdx}'],
    {
      cwd: root,
      exclude: file => /node_modules|dist/.test(file),
    }
  )
  assert.ok(files.length > 500, 'found the sources')
  const found = []
  for (const file of files) {
    const source = readFileSync(path.join(root, file), 'utf8')
    for (const [, list] of source.matchAll(/import\s*\{([^}]*)\}\s*from\s*'lucide-react'/g)) {
      for (const entry of list.split(',')) {
        const name = entry
          .trim()
          .replace(/^type /, '')
          .split(/\s+as\s+/)[0]
        if (stock.test(name)) found.push(`${file}: ${name}`)
      }
    }
  }
  assert.deepEqual(found, [])
})
