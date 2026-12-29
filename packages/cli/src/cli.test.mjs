import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

import { runCli } from './bin.mjs'
import { commands, errorCodes } from './commands.mjs'

const json = argv => {
  const result = runCli([...argv, '--json'])
  return { ...result, envelope: JSON.parse(result.output) }
}

/** One valid invocation per command, so every command is exercised end to end. */
const samples = {
  search: ['search', 'dialog'],
  component: ['component', 'dialog'],
  example: ['example', 'badge', 'Sizes'],
  token: ['token', '--a63-surface-page'],
  docs: ['docs', 'theme-system'],
  api: ['api', 'MediaLightbox'],
  build: ['build', 'billing', 'settings', 'page'],
  template: ['template', 'settings-page'],
  copy: ['copy', 'settings-page', mkdtempSync(path.join(tmpdir(), 'atom63-copy-'))],
  rules: ['rules'],
  spacing: [
    'spacing',
    fileURLToPath(new URL('../test/fixtures/ink-rows@2x.png', import.meta.url)),
    '--scale',
    '2',
  ],
  gap: ['gap', 'a', 'token', 'for', 'a', 'hint', 'gap', '--kind', 'token'],
  agents: ['agents'],
  check: ['check', 'README.md'],
  manifest: ['manifest'],
}

describe('atom63 CLI', () => {
  it('describes exactly the command table in its manifest', () => {
    const { envelope } = json(['manifest'])
    assert.equal(envelope.type, 'manifest')
    assert.deepEqual(
      envelope.data.commands.map(command => command.name),
      commands.map(command => command.name)
    )
    assert.deepEqual(envelope.data.errorCodes, errorCodes)
  })

  // `optical` starts a browser, so apps/docs/visual/optical.visual.ts runs it.
  for (const command of commands.filter(({ name }) => name !== 'optical')) {
    it(`answers \`${command.name}\` with a declared type, as JSON and as text`, async () => {
      const argv = samples[command.name]
      assert.ok(argv, `add a sample invocation for ${command.name}`)
      // `check` answers with a promise; awaiting the others changes nothing.
      const result = await runCli([...argv, '--json'])
      const { exitCode } = result
      const envelope = JSON.parse(result.output)
      assert.equal(exitCode, 0)
      assert.ok(command.returns.includes(envelope.type), envelope.type)
      const text = await runCli(argv)
      assert.equal(text.exitCode, 0)
      assert.ok(text.output.trim().length > 0)
    })
  }

  it('says what to install when a project has no Playwright to open a page with', () => {
    const bin = fileURLToPath(new URL('./bin.mjs', import.meta.url))
    const { status, stdout } = spawnSync(
      process.execPath,
      [bin, 'optical', 'http://localhost:1', '--json'],
      {
        cwd: mkdtempSync(path.join(tmpdir(), 'atom63-optical-')),
        encoding: 'utf8',
        // A machine with a global Playwright names it here.
        env: { ...process.env, NODE_PATH: '' },
      }
    )
    assert.equal(status, 1)
    assert.equal(JSON.parse(stdout).data.code, 'optical.missing_dependency')
  })

  it('renders every response type a command declares, including token.results', () => {
    const { envelope } = json(['token', 'on', 'media', 'surface'])
    assert.equal(envelope.type, 'token.results')
    assert.match(runCli(['token', 'on', 'media', 'surface']).output, /--a63-on-media-surface/)
  })

  it('says whether a token is public or internal', () => {
    const { envelope } = json(['token', '--a63-action-primary'])
    assert.equal(envelope.data.tier, 'public')
    assert.equal(envelope.data.lifecycle, 'stable')
    assert.equal(envelope.data.role, 'primary')
    assert.match(runCli(['token', '--a63-action-primary']).output, /Public \(stable\)/)
    assert.match(runCli(['token', '--a63-brand-500']).output, /Public, read-only/)
    assert.equal(
      json(['token', '--a63-action-control-border-width']).envelope.data.tier,
      'internal'
    )
  })

  it('joins the words of an unquoted query', () => {
    const { envelope } = json(['search', 'date', 'picker', '--limit', '1'])
    assert.equal(envelope.data.query, 'date picker')
    assert.equal(envelope.data.results[0].id, 'date-picker')
  })

  it('exits 1 with a coded error envelope when a query fails', () => {
    const { exitCode, envelope } = json(['component', 'buton'])
    assert.equal(exitCode, 1)
    assert.deepEqual(envelope, {
      type: 'error',
      data: {
        code: 'component.not_found',
        message: 'No component "buton".',
        suggestions: ['button'],
      },
    })
  })

  it('exits 2 for a wrong command line', () => {
    assert.equal(json(['nope']).envelope.data.code, 'usage.unknown_command')
    assert.equal(json(['component']).envelope.data.code, 'usage.missing_argument')
    assert.equal(json(['search', 'x', '--kind', 'widget']).envelope.data.code, 'usage.invalid_flag')
    assert.equal(json(['search', 'x', '--limit', '0']).envelope.data.code, 'usage.invalid_flag')
    assert.equal(json(['search', 'x', '--bogus']).envelope.data.code, 'usage.invalid_flag')
    for (const argv of [['nope'], ['component'], ['search', 'x', '--limit', '0']]) {
      assert.equal(runCli(argv).exitCode, 2)
    }
  })

  it('only uses documented error codes', () => {
    const codes = [
      json(['nope']),
      json(['component']),
      json(['component', 'buton']),
      json(['example', 'badge', 'Size']),
      json(['docs', 'nope']),
    ].map(result => result.envelope.data.code)
    for (const code of codes) assert.ok(errorCodes.includes(code), code)
  })

  it('prints the manifest for no command or --help', () => {
    assert.match(runCli([]).output, /^atom63 search <query>/)
    assert.match(runCli(['--help']).output, /^atom63 search <query>/)
  })

  it('runs as an executable: JSON on stdout, exit code from the result', () => {
    const bin = fileURLToPath(new URL('./bin.mjs', import.meta.url))
    const ok = execFileSync(process.execPath, [bin, 'component', 'kbd', '--json'], {
      encoding: 'utf8',
    })
    assert.equal(JSON.parse(ok).type, 'component.detail')
    const button = JSON.parse(
      execFileSync(process.execPath, [bin, 'component', 'button', '--json'], { encoding: 'utf8' })
    )
    assert.equal(button.data.axisGuidance.size.md, 'Default.')
    const missing = spawnSync(process.execPath, [bin, 'component', 'buton', '--json'], {
      encoding: 'utf8',
    })
    assert.equal(missing.status, 1)
    assert.equal(JSON.parse(missing.stdout).data.code, 'component.not_found')
  })
})

const templateIds = JSON.parse(
  readFileSync(new URL('../generated/agent-index.json', import.meta.url), 'utf8')
).templates.map(template => template.id)

describe('atom63 copy', () => {
  it('writes the template and every block it uses', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'atom63-copy-'))
    const { exitCode, envelope } = json(['copy', 'list-page', dir])
    assert.equal(exitCode, 0)
    const written = envelope.data.written.map(file => path.resolve(file))
    assert.ok(written.some(file => file.endsWith(path.join('pages/list-page/list-page.tsx'))))
    assert.ok(written.some(file => file.endsWith(path.join('blocks/empty-state/empty-state.tsx'))))
  })

  it('copies the sibling modules a page imports from another page', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'atom63-copy-'))
    const written = json(['copy', 'dashboard-page', dir]).envelope.data.written
    assert.ok(written.some(file => file.endsWith(path.join('pages/list-page/list-page-data.ts'))))
  })

  it('keeps every relative import resolvable for every template', () => {
    assert.ok(templateIds.length > 0)
    for (const id of templateIds) {
      const dir = mkdtempSync(path.join(tmpdir(), 'atom63-copy-'))
      const { exitCode, envelope } = json(['copy', id, dir])
      assert.equal(exitCode, 0, id)
      const written = envelope.data.written.map(file => path.resolve(file))
      for (const file of written) {
        const source = readFileSync(file, 'utf8')
        for (const [, specifier] of source.matchAll(/from '(\.[^']+)'/g)) {
          const target = path.resolve(path.dirname(file), specifier)
          assert.ok(
            ['.tsx', '.ts'].some(extension => existsSync(target + extension)),
            `${id}: ${path.relative(dir, file)} imports ${specifier}, which was not copied`
          )
        }
      }
    }
  })

  it('leaves existing files alone unless --force is passed', () => {
    const dir = mkdtempSync(path.join(tmpdir(), 'atom63-copy-'))
    json(['copy', 'page-header', dir])
    const again = json(['copy', 'page-header', dir]).envelope.data
    assert.deepEqual(again.written, [])
    assert.equal(again.skipped.length, 1)
    assert.equal(json(['copy', 'page-header', dir, '--force']).envelope.data.written.length, 1)
  })

  it('suggests the closest template id for a typo', () => {
    const { exitCode, envelope } = json(['copy', 'setings-page', tmpdir()])
    assert.equal(exitCode, 1)
    assert.equal(envelope.data.code, 'template.not_found')
    assert.ok(envelope.data.suggestions.includes('settings-page'))
  })
})
