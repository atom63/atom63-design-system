import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

const bin = fileURLToPath(new URL('../bin/atom63-craft-css.mjs', import.meta.url))
const project = css => {
  const dir = mkdtempSync(path.join(tmpdir(), 'craft-css-'))
  mkdirSync(path.join(dir, 'src'))
  writeFileSync(path.join(dir, 'src/app.css'), css)
  return dir
}
const run = (cwd, ...args) => spawnSync(process.execPath, [bin, ...args], { cwd, encoding: 'utf8' })

describe('atom63-craft-css', () => {
  it('reports findings in a project’s stylesheets and fails', () => {
    const cwd = project('.a { z-index: 999; --app-gap: 4px; gap: var(--app-gap); }\n')
    const result = run(cwd)
    assert.equal(result.status, 1)
    assert.match(result.stderr, /src\/app\.css:1 {2}raw-z-index {2}z-index: 999/)
    assert.doesNotMatch(result.stderr, /unknown-token/)
  })

  it('passes a file at its baseline and asks to lower one above the count', () => {
    const cwd = project('.a { border-radius: 999px; }\n')
    execFileSync(process.execPath, [bin, '--baseline', 'b.json', '--write-baseline'], { cwd })
    assert.equal(run(cwd, '--baseline', 'b.json').status, 0)
    writeFileSync(path.join(cwd, 'src/app.css'), '.a { border-radius: var(--radius-full); }\n')
    const result = run(cwd, '--baseline', 'b.json')
    assert.equal(result.status, 0)
    assert.match(result.stdout, /raw-radius src\/app\.css: 0 of 1/)
  })

  it('fixes reads with a same-value public token and leaves writes alone', () => {
    const cwd = project(
      '.a { box-shadow: var(--a63-overlay-shadow); }\n.b { --a63-overlay-shadow: none; }\n'
    )
    run(cwd, '--fix')
    assert.equal(
      readFileSync(path.join(cwd, 'src/app.css'), 'utf8'),
      '.a { box-shadow: var(--a63-elevation-3); }\n.b { --a63-overlay-shadow: none; }\n'
    )
  })
})
