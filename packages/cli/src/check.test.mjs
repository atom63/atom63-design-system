import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

import { check, replayCommands } from './check.mjs'
import { commands } from './commands.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const bin = path.join(here, 'bin.mjs')
const plugin = path.resolve(here, '../../eslint-plugin')

const made = []
/** A temporary directory, removed when the tests end. */
const temporary = prefix => {
  const dir = mkdtempSync(path.join(tmpdir(), prefix))
  made.push(dir)
  return dir
}
after(() => {
  for (const dir of made) rmSync(dir, { recursive: true, force: true })
})

/**
 * A project like the starter's, from a fixture folder: the fixture's files, an
 * ESLint config with the Atom63 rules, and ESLint and the plugin linked in
 * from this repo.
 */
function project(fixture) {
  const dir = temporary('atom63-check-')
  cpSync(path.join(here, '../test/fixtures/check', fixture), dir, { recursive: true })
  mkdirSync(path.join(dir, 'node_modules/@atom63'), { recursive: true })
  symlinkSync(plugin, path.join(dir, 'node_modules/@atom63/eslint-plugin'), 'dir')
  symlinkSync(
    path.join(plugin, 'node_modules/eslint'),
    path.join(dir, 'node_modules/eslint'),
    'dir'
  )
  writeFileSync(path.join(dir, 'package.json'), '{ "name": "fixture", "type": "module" }\n')
  writeFileSync(
    path.join(dir, 'eslint.config.js'),
    "import atom63 from '@atom63/eslint-plugin'\n\nexport default [...atom63.configs.recommended]\n"
  )
  return dir
}

/** Runs without NODE_PATH, so the machine's global packages (an ESLint, say) are not found. */
const cli = (args, cwd) => {
  const { NODE_PATH: _, ...env } = process.env
  const result = spawnSync(process.execPath, [bin, 'check', ...args], {
    cwd,
    env,
    encoding: 'utf8',
  })
  return { status: result.status, stdout: result.stdout, stderr: result.stderr }
}

const named = findings => findings.map(f => `${f.file} ${f.kind} ${f.rule}`).sort()

describe('atom63 check', () => {
  it('passes a clean project and exits 0', async () => {
    const dir = project('clean')
    const { type, data } = await check({ cwd: dir, commands })
    assert.equal(type, 'check.report')
    assert.deepEqual(data.findings, [])
    assert.equal(data.ok, true)
    assert.equal(data.checked.stylesheets, 1)
    assert.equal(data.checked.docs, 1)
    const run = cli([], dir)
    assert.equal(run.status, 0, run.stderr)
    assert.match(run.stdout, /atom63 check passed \(project\)/)
  })

  it('names a raw colour, an undefined token and a made-up command, and exits 1', async () => {
    const dir = project('bad')
    const { data } = await check({ cwd: dir, commands })
    assert.equal(data.ok, false)
    assert.deepEqual(named(data.findings), [
      'AGENTS.md command unknown-command',
      'AGENTS.md command unknown-flag',
      'src/bad.css css raw-color',
      'src/bad.css css unknown-token',
      'src/bad.js lint atom63/raw-color',
      'src/bad.js lint atom63/unknown-token',
    ])
    const run = cli([], dir)
    assert.equal(run.status, 1)
    for (const expected of [
      /src\/bad\.css:2 {2}error {2}raw-color {2}color: #ff0000/,
      /src\/bad\.css:3 {2}error {2}unknown-token {2}--a63-not-a-token/,
      /src\/bad\.js:1 {2}error {2}atom63\/raw-color/,
      /src\/bad\.js:2 {2}error {2}atom63\/unknown-token/,
      /AGENTS\.md:3 {2}error {2}unknown-command {2}atom63 deploy is not a command/,
      /AGENTS\.md:4 {2}error {2}unknown-flag {2}atom63 search has no --bogus flag/,
    ]) {
      assert.match(run.stderr, expected)
    }
  })

  it('reports each composition policy: its lint findings, or that a render holds it', async () => {
    const dir = project('clean')
    writeFileSync(
      path.join(dir, 'src/screen.jsx'),
      [
        "import { Button } from '@atom63/ui-react'",
        '',
        'export const Screen = () => (',
        '  <>',
        '    <Button variant="primary">Save</Button>',
        '    <Button variant="primary">Publish</Button>',
        '  </>',
        ')',
        '',
      ].join('\n')
    )
    // The starter lints TSX through typescript-eslint; plain ESLint needs JSX switched on.
    writeFileSync(
      path.join(dir, 'eslint.config.js'),
      [
        "import atom63 from '@atom63/eslint-plugin'",
        '',
        'export default [',
        '  ...atom63.configs.recommended,',
        '  { languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } } },',
        ']',
        '',
      ].join('\n')
    )
    const { data } = await check({ cwd: dir, commands })
    assert.deepEqual(named(data.findings), ['src/screen.jsx lint atom63/single-primary'])
    const byId = Object.fromEntries(data.policies.map(policy => [policy.id, policy]))
    assert.deepEqual(
      { checked: byId['single-primary'].checked, findings: byId['single-primary'].findings },
      { checked: true, findings: 1 }
    )
    assert.equal(byId['single-primary'].max, 1)
    assert.equal(byId['quiet-secondary'].findings, 0)
    // A budget only a render can show is never reported as passed.
    assert.equal(byId['accent-cues'].checked, false)
    assert.deepEqual(byId['accent-cues'].heldBy, ['runtime accent-cues'])
    assert.equal('findings' in byId['accent-cues'], false)
    const run = cli([], dir)
    assert.match(run.stdout + run.stderr, /single-primary \(view\): 1 over budget/)
    assert.match(
      run.stdout + run.stderr,
      /accent-cues \(view\): not checked here \(runtime accent-cues/
    )
  })

  it('prints one JSON envelope with --json, on stdout even when it fails', () => {
    const run = cli(['--json'], project('bad'))
    assert.equal(run.status, 1)
    const envelope = JSON.parse(run.stdout)
    assert.equal(envelope.type, 'check.report')
    assert.equal(envelope.data.errors, 6)
    assert.equal(envelope.data.scope, 'project')
  })

  it('checks only the paths it is given', async () => {
    const dir = project('bad')
    const { data } = await check({ cwd: dir, paths: ['src/bad.css'], commands })
    assert.equal(data.scope, 'paths')
    assert.deepEqual(named(data.findings), [
      'src/bad.css css raw-color',
      'src/bad.css css unknown-token',
    ])
    assert.deepEqual(data.checked, { scripts: 0, stylesheets: 1, docs: 0 })
    const run = cli(['src/bad.js', 'AGENTS.md', '--json'], dir)
    assert.deepEqual(
      [...new Set(JSON.parse(run.stdout).data.findings.map(f => f.file))],
      ['AGENTS.md', 'src/bad.js']
    )
  })

  it('checks git changes with --changed and the index with --staged', async () => {
    const dir = project('clean')
    const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'ignore' })
    git('init', '-q')
    writeFileSync(path.join(dir, '.gitignore'), 'node_modules\n')
    git('add', '.')
    git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'clean')
    assert.equal((await check({ cwd: dir, changed: true, commands })).data.checked.stylesheets, 0)

    cpSync(path.join(here, '../test/fixtures/check/bad/src/bad.css'), path.join(dir, 'src/new.css'))
    const changed = await check({ cwd: dir, changed: true, commands })
    assert.equal(changed.data.scope, 'changed')
    assert.deepEqual(named(changed.data.findings), [
      'src/new.css css raw-color',
      'src/new.css css unknown-token',
    ])
    // Untracked is not staged.
    assert.equal((await check({ cwd: dir, staged: true, commands })).data.ok, true)
    git('add', 'src/new.css')
    const staged = cli(['--staged'], dir)
    assert.equal(staged.status, 1)
    assert.match(staged.stderr, /src\/new\.css:2 {2}error {2}raw-color/)
  })

  it('reads a non-ASCII file name from git as written', async () => {
    const dir = project('clean')
    const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'ignore' })
    git('init', '-q')
    git('config', 'core.quotePath', 'true')
    // No .gitignore: --changed must still leave node_modules alone.
    cpSync(
      path.join(here, '../test/fixtures/check/bad/src/bad.css'),
      path.join(dir, 'src/页面.css')
    )
    git('add', 'src/页面.css')
    for (const scope of [{ staged: true }, { changed: true }]) {
      const { data } = await check({ cwd: dir, commands, ...scope })
      assert.deepEqual(named(data.findings), [
        'src/页面.css css raw-color',
        'src/页面.css css unknown-token',
      ])
    }
  })

  it('checks a named file in a dot folder, and refuses one outside the project', () => {
    const dir = project('clean')
    mkdirSync(path.join(dir, '.storybook'))
    cpSync(
      path.join(here, '../test/fixtures/check/bad/src/bad.css'),
      path.join(dir, '.storybook/theme.css')
    )
    const run = cli(['.storybook/theme.css'], dir)
    assert.equal(run.status, 1)
    assert.match(run.stderr, /^\.storybook\/theme\.css:2 {2}error {2}raw-color/m)
    // The whole-project walk still leaves dot folders alone.
    assert.equal(cli([], dir).status, 0)

    const elsewhere = path.join(temporary('atom63-elsewhere-'), 'x.css')
    writeFileSync(elsewhere, '.x { color: red; }\n')
    const away = JSON.parse(cli([elsewhere, '--json'], dir).stdout)
    assert.equal(away.data.code, 'check.path_outside_project')

    const hookRun = file =>
      spawnSync(process.execPath, [bin, 'hook', 'claude'], {
        cwd: dir,
        input: JSON.stringify({ tool_input: { file_path: file } }),
        encoding: 'utf8',
      })
    const dotted = hookRun(path.join(dir, '.storybook/theme.css'))
    assert.equal(dotted.status, 2)
    assert.match(dotted.stderr, /\.storybook\/theme\.css:2/)
    // An edit outside the project is not the project's to check.
    assert.equal(hookRun(elsewhere).status, 0)
  })

  it('fails with check.path_not_found for a path that does not exist', () => {
    const run = cli(['does-not-exist.css', '--json'], project('clean'))
    assert.equal(run.status, 1)
    assert.equal(JSON.parse(run.stdout).data.code, 'check.path_not_found')
  })

  it('fails, naming what to install, when a scanner is missing', () => {
    const dir = project('bad')
    rmSync(path.join(dir, 'node_modules/@atom63/eslint-plugin'))
    const css = JSON.parse(cli(['src/bad.css', '--json'], dir).stdout)
    assert.equal(css.data.code, 'check.missing_dependency')
    assert.match(css.data.message, /pnpm add -D @atom63\/eslint-plugin/)
    rmSync(path.join(dir, 'node_modules/eslint'))
    const run = cli(['src/bad.js'], dir)
    assert.equal(run.status, 1)
    assert.match(run.stderr, /pnpm add -D eslint/)
    // Nothing to lint or scan needs neither.
    assert.equal(cli(['AGENTS.md', '--json'], dir).stdout.includes('check.report'), true)
  })

  it('finds a scanner missing even when NODE_PATH holds one', () => {
    const dir = project('bad')
    rmSync(path.join(dir, 'node_modules/eslint'))
    const globals = temporary('atom63-global-')
    mkdirSync(path.join(globals, 'eslint'))
    writeFileSync(path.join(globals, 'eslint/index.js'), 'exports.ESLint = class {}\n')
    const before = process.env.NODE_PATH
    process.env.NODE_PATH = globals
    try {
      const run = cli(['src/bad.js', '--json'], dir)
      assert.equal(run.status, 1)
      assert.equal(JSON.parse(run.stdout).data.code, 'check.missing_dependency')
    } finally {
      if (before === undefined) delete process.env.NODE_PATH
      else process.env.NODE_PATH = before
    }
  })

  it('fails with check.no_git outside a repository', async () => {
    const run = cli(['--changed', '--json'], temporary('atom63-nogit-'))
    assert.equal(run.status, 1)
    assert.equal(JSON.parse(run.stdout).data.code, 'check.no_git')
  })

  it('reads commands only from code, and lets CSS variables through as arguments', () => {
    const known = new Map([
      ['token', new Set(['json'])],
      ['search', new Set(['json', 'limit'])],
    ])
    const found = replayCommands(
      [
        'The atom63 CLI and `@atom63/cli` and `atom63-craft-css src` are not commands.',
        'Neither is `pnpm create atom63 my-site --kind app`, `npm create atom63 docs` nor `npm init atom63 web`.',
        '`atom63 token --a63-surface-page --json` and `pnpm exec atom63 search x --limit 2`',
        '```sh',
        'npx atom63 serch dialog',
        '```',
      ].join('\n'),
      known
    )
    assert.deepEqual(found, [
      {
        rule: 'unknown-command',
        line: 5,
        message: 'atom63 serch is not a command. Run atom63 manifest for the list.',
      },
    ])
  })
})

describe('atom63 hook', () => {
  const hook = (tool, payload, cwd) =>
    spawnSync(process.execPath, [bin, 'hook', tool], {
      cwd,
      input: typeof payload === 'string' ? payload : JSON.stringify(payload),
      encoding: 'utf8',
    })

  it('reads the edited file from each agent and hands the report back its way', () => {
    const dir = project('bad')
    const css = path.join(dir, 'src/bad.css')

    const claude = hook('claude', { tool_name: 'Write', tool_input: { file_path: css } }, dir)
    assert.equal(claude.status, 2)
    assert.match(claude.stderr, /^src\/bad\.css:2 {2}error {2}raw-color/m)
    // Only the edited file: the project's other bad files are not reported.
    assert.doesNotMatch(claude.stderr, /src\/bad\.js|AGENTS\.md/)

    const patch = '*** Begin Patch\n*** Update File: src/bad.js\n@@\n-a\n+b\n*** End Patch\n'
    const codex = hook('codex', { tool_name: 'apply_patch', tool_input: { command: patch } }, dir)
    assert.equal(codex.status, 0)
    const blocked = JSON.parse(codex.stdout)
    assert.equal(blocked.decision, 'block')
    assert.match(blocked.reason, /src\/bad\.js:1 {2}error {2}atom63\/raw-color/)
    assert.doesNotMatch(blocked.reason, /src\/bad\.css|AGENTS\.md/)

    const cursor = hook(
      'cursor',
      { file_path: path.join(dir, 'AGENTS.md'), edits: [{ old_string: '', new_string: 'x' }] },
      dir
    )
    assert.equal(cursor.status, 0)
    assert.match(JSON.parse(cursor.stdout).additional_context, /unknown-command/)
  })

  it('stays quiet on a clean edit, an unreadable payload or no file', () => {
    const dir = project('clean')
    const css = path.join(dir, 'src/app.css')
    for (const [tool, payload] of [
      ['claude', { tool_input: { file_path: css } }],
      ['codex', { tool_input: { command: '*** Add File: src/app.css\n' } }],
      ['cursor', 'not json'],
      ['claude', { tool_input: {} }],
      ['cursor', { file_path: css, edits: [] }],
      ['claude', { tool_input: { file_path: path.join(dir, 'src/deleted.css') } }],
    ]) {
      const run = hook(tool, payload, dir)
      assert.equal(run.status, 0, `${tool}: ${run.stderr}`)
      assert.equal(run.stdout + run.stderr, '')
    }
    assert.equal(hook('vim', {}, dir).status, 2)
  })
})
