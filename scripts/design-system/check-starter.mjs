/**
 * Proves the project starter works: for every kind, generate an app, install
 * it against freshly packed design system tarballs, typecheck, lint and build it,
 * hold its source to the craft rules, prove its agent and git hooks run
 * `atom63 check` (a known-bad edit fails it, finding by finding), and open every route of an app kind
 * (lib/route-check.mjs), again with every optional module on for a kind
 * that has them. With --shadcn it also adds a shadcn
 * component to the first kind's app (the Tailwind + shadcn path the starter
 * promises), then installs the list page template from the Atom63 shadcn
 * registry, served locally, and typechecks and builds again.
 *
 * Needs the packages built first (dist is packed). Needs the network for the
 * third-party dependencies.
 *
 * Usage: node scripts/design-system/check-starter.mjs [--kind <kind>] [--shadcn] [--keep]
 */
import { appendFileSync, copyFileSync, createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

import { kinds, planProject, writeProject } from '../../packages/create/src/generate.mjs'
import { execCommandSync, spawnCommand, spawnCommandSync } from './lib/command.mjs'
import { scanCss, scanSource } from '../../packages/eslint-plugin/src/core/craft.mjs'
import { pnpmOverridesYaml } from './lib/pnpm-overrides.mjs'
import { checkRoutes } from './lib/route-check.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const packages = {
  '@atom63/styles': 'packages/styles',
  '@atom63/ui-foundation': 'packages/ui-foundation',
  '@atom63/ui-react': 'packages/ui-react',
  '@atom63/mdx': 'packages/mdx',
  '@atom63/agent': 'packages/agent',
  '@atom63/widgets': 'packages/widgets',
  '@atom63/eslint-plugin': 'packages/eslint-plugin',
  '@atom63/cli': 'packages/cli',
}
/* Routes each kind's route check opens; keep them in step with its router. */
const kindRoutes = {
  app: ['/', '/invoices', '/settings', '/welcome', '/sign-in'],
  portfolio: [
    '/',
    '/projects',
    '/projects/night-trip-planner',
    '/writing',
    '/writing/designing-for-interruptions',
    '/timeline',
    '/resume',
  ],
}
/*
 * Kinds with optional modules: the config file and the routes the modules
 * add. The check builds the app again with every module on and opens those
 * routes too, so a module that is off by default cannot rot.
 */
const kindModules = {
  portfolio: {
    config: 'src/portfolio.config.ts',
    routes: ['/slides', '/slides/planning-backwards'],
  },
}
const withShadcn = process.argv.includes('--shadcn')
const keep = process.argv.includes('--keep')
const kindFlag = process.argv.indexOf('--kind')
const checkedKinds = kindFlag === -1 ? kinds : [process.argv[kindFlag + 1]]

const work = mkdtempSync(path.join(tmpdir(), 'atom63-starter-'))
const tarballs = path.join(work, 'tarballs')

const run = (command, args, cwd) => {
  process.stdout.write(`\n$ ${command} ${args.join(' ')}\n`)
  execCommandSync(command, args, { cwd, stdio: 'inherit', env: { ...process.env, CI: 'true' } })
}

/** Serve a directory over HTTP on a free local port. */
function serveRegistry(directory) {
  const server = createServer((request, response) => {
    const file = path.join(directory, decodeURIComponent(new URL(request.url, 'http://x').pathname))
    if (!file.startsWith(directory) || !existsSync(file)) {
      response.writeHead(404).end()
      return
    }
    response.writeHead(200, { 'content-type': 'application/json' })
    createReadStream(file).pipe(response)
  })
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address()
      resolve({ url: `http://127.0.0.1:${port}`, close: () => server.close() })
    })
  })
}

/* Like run(), but without blocking the event loop, so the registry server in
   this process can answer while the child runs. */
const runAsync = (command, args, cwd) =>
  new Promise((resolve, reject) => {
    process.stdout.write(`\n$ ${command} ${args.join(' ')}\n`)
    const child = spawnCommand(command, args, {
      cwd,
      stdio: 'inherit',
      env: { ...process.env, CI: 'true' },
    })
    child.on('error', reject)
    child.on('exit', code =>
      code === 0 ? resolve() : reject(new Error(`${command} ${args[0]} exited with ${code}`))
    )
  })

/* Known-bad input for `atom63 check`, shared with its unit tests. */
const badFixture = path.join(root, 'packages/cli/test/fixtures/check/bad')

/**
 * The starter hands `atom63 check` to the agents and to git: the three agent
 * hook files are there and call it, a known-bad edit fails it with each
 * finding named (through `atom63 check`, the Claude Code hook and the git
 * pre-commit hook), and the app is clean again afterwards.
 */
function checkHooks(app, kind) {
  for (const [file, tool] of [
    ['.claude/settings.json', 'claude'],
    ['.codex/hooks.json', 'codex'],
    ['.cursor/hooks.json', 'cursor'],
  ]) {
    const text = readFileSync(path.join(app, file), 'utf8')
    if (!text.includes(`atom63 hook ${tool}`)) {
      throw new Error(`The ${kind} starter's ${file} does not run atom63 hook ${tool}`)
    }
  }
  const preCommit = path.join(app, '.githooks/pre-commit')
  if (!(statSync(preCommit).mode & 0o100)) {
    throw new Error(`The ${kind} starter's .githooks/pre-commit is not executable`)
  }

  const capture = (command, args, input) => {
    const result = spawnCommandSync(command, args, {
      cwd: app,
      input,
      encoding: 'utf8',
      env: { ...process.env, CI: 'true' },
    })
    return { status: result.status, output: `${result.stdout}${result.stderr}` }
  }
  const expectFindings = (label, { status, output }, expectedStatus, rules) => {
    process.stdout.write(`\n$ ${label} (expect exit ${expectedStatus})\n${output}`)
    if (status !== expectedStatus) {
      throw new Error(`${label} exited ${status} in the ${kind} starter, not ${expectedStatus}`)
    }
    const missing = rules.filter(rule => !output.includes(rule))
    if (missing.length > 0) {
      throw new Error(`${label} in the ${kind} starter did not name ${missing.join(', ')}`)
    }
  }

  const agents = path.join(app, 'AGENTS.md')
  const agentsText = readFileSync(agents, 'utf8')
  const bad = ['src/bad.css', 'src/bad.js'].map(file => path.join(app, file))
  copyFileSync(path.join(badFixture, 'src/bad.css'), bad[0])
  copyFileSync(path.join(badFixture, 'src/bad.js'), bad[1])
  appendFileSync(agents, '\nShip it with `pnpm exec atom63 deploy`.\n')
  try {
    expectFindings('pnpm exec atom63 check', capture('pnpm', ['exec', 'atom63', 'check']), 1, [
      'raw-color',
      'unknown-token  --a63-not-a-token',
      'atom63/unknown-token',
      'atom63 deploy is not a command',
    ])
    // Each agent's payload, as its hook docs give it, for an edit of the bad stylesheet.
    const payloads = {
      claude: [{ tool_name: 'Write', tool_input: { file_path: bad[0] } }, 2],
      codex: [
        {
          tool_name: 'apply_patch',
          tool_input: { command: '*** Begin Patch\n*** Add File: src/bad.css\n*** End Patch\n' },
        },
        0,
      ],
      cursor: [{ file_path: bad[0], edits: [] }, 0],
    }
    for (const [tool, [payload, status]] of Object.entries(payloads)) {
      expectFindings(
        `pnpm exec atom63 hook ${tool}`,
        capture('pnpm', ['exec', 'atom63', 'hook', tool], JSON.stringify(payload)),
        status,
        ['src/bad.css:2', 'raw-color', 'unknown-token']
      )
    }

    // The pre-commit hook: `pnpm install` ran outside a repository, so run `prepare` again
    // once there is one, as the starter tells people to.
    run('git', ['init', '-q'], app)
    run('pnpm', ['run', 'prepare'], app)
    run('git', ['add', 'src/bad.css'], app)
    expectFindings(
      'git commit',
      capture('git', [
        '-c',
        'user.name=starter',
        '-c',
        'user.email=starter@example.com',
        'commit',
        '-m',
        'bad',
      ]),
      1,
      ['raw-color', 'unknown-token']
    )
  } finally {
    for (const file of bad) rmSync(file, { force: true })
    writeFileSync(agents, agentsText)
    rmSync(path.join(app, '.git'), { recursive: true, force: true })
  }
  run('pnpm', ['check'], app)
  process.stdout.write(`\nThe ${kind} starter hands atom63 check to its agent and git hooks.\n`)
}

let failed = false
try {
  for (const [name, directory] of Object.entries(packages)) {
    const manifest = JSON.parse(readFileSync(path.join(root, directory, 'package.json'), 'utf8'))
    if (manifest.files?.includes('dist')) {
      const dist = path.join(root, directory, 'dist')
      try {
        readdirSync(dist)
      } catch {
        throw new Error(`${name} has no dist; build it before running the starter check`)
      }
    }
    run('pnpm', ['pack', '--pack-destination', tarballs], path.join(root, directory))
  }
  const tarballFor = name => {
    const prefix = name.replace('@', '').replace('/', '-')
    const file = readdirSync(tarballs).find(entry => entry.startsWith(`${prefix}-`))
    if (!file) throw new Error(`No tarball for ${name}`)
    return `file:${path.join(tarballs, file)}`
  }

  for (const kind of checkedKinds) {
    const app = path.join(work, `app-${kind}`)
    const files = planProject({ name: `starter-check-${kind}`, kind, title: 'Starter check' })
    writeProject(app, files)

    // Point the app, and every package that depends on another, at the tarballs.
    const manifestPath = path.join(app, 'package.json')
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
    const overrides = Object.fromEntries(
      Object.keys(packages).map(name => [name, tarballFor(name)])
    )
    for (const name of Object.keys(packages)) {
      for (const field of ['dependencies', 'devDependencies']) {
        if (manifest[field][name]) manifest[field][name] = overrides[name]
      }
    }
    writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`)
    writeFileSync(path.join(app, 'pnpm-workspace.yaml'), pnpmOverridesYaml(overrides))

    run('pnpm', ['install', '--no-frozen-lockfile'], app)
    run('pnpm', ['typecheck'], app)
    run('pnpm', ['lint'], app)
    run('pnpm', ['check'], app)
    checkHooks(app, kind)
    run('pnpm', ['build'], app)

    const violations = []
    for (const [relative, text] of files) {
      if (!relative.startsWith('src/')) continue
      const found = relative.endsWith('.css')
        ? scanCss(text)
        : /\.(tsx?|mdx)$/.test(relative)
          ? scanSource(text)
          : []
      for (const violation of found)
        violations.push(`${relative}:${violation.line} ${violation.rule} ${violation.match}`)
    }
    if (violations.length > 0) {
      throw new Error(`The ${kind} starter breaks the craft rules:\n  ${violations.join('\n  ')}`)
    }
    process.stdout.write(`\nThe ${kind} starter passes the craft rules.\n`)

    if (kindRoutes[kind]) {
      const { problems, summary } = await checkRoutes({ appDir: app, routes: kindRoutes[kind] })
      if (problems.length > 0) {
        throw new Error(`The ${kind} starter fails its route check:\n  ${problems.join('\n  ')}`)
      }
      process.stdout.write(`The ${kind} starter passes its route check (${summary}).\n`)
    }

    if (kindModules[kind]) {
      const { config, routes } = kindModules[kind]
      const configPath = path.join(app, config)
      const source = readFileSync(configPath, 'utf8')
      const allOn = source.replace(/^(\s+\w+): false,$/gm, '$1: true,')
      if (allOn === source) throw new Error(`${config} has no module switched off to turn on`)
      writeFileSync(configPath, allOn)
      run('pnpm', ['build'], app)
      const { problems, summary } = await checkRoutes({
        appDir: app,
        routes: [...kindRoutes[kind], ...routes],
      })
      if (problems.length > 0) {
        throw new Error(
          `The ${kind} starter fails its route check with every module on:\n  ${problems.join('\n  ')}`
        )
      }
      process.stdout.write(
        `The ${kind} starter passes its route check with every module on (${summary}).\n`
      )
      writeFileSync(configPath, source)
    }

    if (withShadcn && kind === checkedKinds[0]) {
      run(
        'pnpm',
        [
          'dlx',
          'shadcn@latest',
          'add',
          'button',
          '--yes',
          '--overwrite',
          '--path',
          'src/components/ui',
        ],
        app
      )
      writeFileSync(
        path.join(app, 'src/shadcn-check.tsx'),
        "import { Button } from '@/components/ui/button'\n\nexport const ShadcnCheck = () => <Button>shadcn</Button>\n"
      )
      run('pnpm', ['build'], app)

      // The template registry: a page item pulls its blocks in by URL.
      const { url, close } = await serveRegistry(path.join(work, 'registry'))
      try {
        run(
          'node',
          [
            path.join(root, 'scripts/design-system/build-registry.mjs'),
            '--base',
            url,
            '--out',
            path.join(work, 'registry/r'),
          ],
          root
        )
        await runAsync(
          'pnpm',
          ['dlx', 'shadcn@latest', 'add', `${url}/r/list-page.json`, '--yes', '--overwrite'],
          app
        )
      } finally {
        close()
      }
      for (const block of ['data-table-section', 'empty-state', 'app-shell']) {
        const file = path.join(app, `src/components/atom63/blocks/${block}/${block}.tsx`)
        if (!existsSync(file)) throw new Error(`shadcn add list-page did not install ${block}`)
      }
      writeFileSync(
        path.join(app, 'src/template-check.tsx'),
        "import { ListPage } from '@/components/atom63/pages/list-page/list-page'\n\nexport const TemplateCheck = () => <ListPage />\n"
      )
      run('pnpm', ['typecheck'], app)
      run('pnpm', ['build'], app)
    }
  }

  process.stdout.write('\nStarter check passed.\n')
} catch (error) {
  failed = true
  process.stderr.write(`\nStarter check failed: ${error.message}\n`)
} finally {
  if (keep) process.stdout.write(`Kept ${work}\n`)
  else rmSync(work, { recursive: true, force: true })
}
process.exitCode = failed ? 1 : 0
