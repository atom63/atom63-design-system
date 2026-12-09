import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { after, describe, it } from 'node:test'

import {
  packageName,
  planProject,
  resolveVersions,
  titleFromName,
  writeProject,
} from './generate.mjs'

const files = planProject({ name: 'my-site', date: '2026-09-25' })
const manifest = JSON.parse(files.get('package.json'))

describe('planProject', () => {
  it('writes the base and the site kind', () => {
    for (const file of [
      '.gitignore',
      'AGENTS.md',
      'components.json',
      'index.html',
      'src/main.tsx',
      'src/styles.css',
      'src/theme.tsx',
      'src/router.tsx',
      'src/pages/home.tsx',
      'src/pages/blog-post.tsx',
      'src/content/blog/hello-world.mdx',
      'vite.config.ts',
    ]) {
      assert.ok(files.has(file), file)
    }
    assert.ok(!files.has('_gitignore'))
  })

  it('fills the title and date placeholders everywhere', () => {
    for (const [file, content] of files) assert.doesNotMatch(content, /\{\{\w+\}\}/, file)
    assert.match(files.get('index.html'), /<title>My site<\/title>/)
    assert.match(files.get('src/content/blog/hello-world.mdx'), /date: '2026-09-25'/)
  })

  it('pins the design system packages to their versions in this repo', () => {
    const version = name =>
      JSON.parse(readFileSync(new URL(`../../${name}/package.json`, import.meta.url), 'utf8'))
        .version
    assert.equal(manifest.dependencies['@atom63/ui-react'], version('ui-react'))
    assert.equal(manifest.dependencies['@atom63/styles'], version('styles'))
    assert.equal(manifest.dependencies['@atom63/mdx'], version('mdx'))
    assert.match(manifest.devDependencies.vite, /^\^\d/)
    assert.equal(manifest.devDependencies.tailwindcss, resolveVersions().tailwindcss)
  })

  it('wires Tailwind, the token stack, the shadcn bridge and MDX', () => {
    const css = files.get('src/styles.css')
    assert.ok(css.indexOf("@import 'tailwindcss'") < css.indexOf("@import '@atom63/styles'"))
    assert.match(css, /@import '@atom63\/styles\/compat\/shadcn'/)
    assert.match(css, /@import '@atom63\/mdx\/styles\/a63\.css'/)
    assert.match(css, /@custom-variant dark/)
    assert.match(files.get('vite.config.ts'), /@mdx-js\/rollup/)
    assert.equal(JSON.parse(files.get('components.json')).aliases.utils, '@/lib/utils')
  })

  it('gives agents the docs-variant guidance and the rules', () => {
    const agents = files.get('AGENTS.md')
    assert.match(agents, /^# My site/)
    assert.match(agents, /https:\/\/system\.atom63\.io\/llms\.txt/)
    assert.match(agents, /<!-- atom63:agents:start/)
  })

  it('writes the docs kind over the same base', () => {
    const docs = planProject({ name: 'my-docs', kind: 'docs', date: '2026-09-25' })
    for (const file of [
      'src/router.tsx',
      'src/content/docs.ts',
      'src/content/docs/introduction.mdx',
      'src/components/docs-sidebar.tsx',
      'src/pages/doc-page.tsx',
      'src/theme.tsx',
      'src/styles.css',
    ]) {
      assert.ok(docs.has(file), file)
    }
    assert.ok(!docs.has('src/content/posts.ts'))
    assert.match(docs.get('src/pages/doc-page.tsx'), /DocsMDXContentProvider/)
  })

  it('writes the app kind from the page templates, without MDX', () => {
    const app = planProject({ name: 'my-app', kind: 'app', date: '2026-09-25' })
    const appManifest = JSON.parse(app.get('package.json'))
    for (const file of [
      'src/router.tsx',
      'src/components/app-layout.tsx',
      'src/templates/pages/dashboard-page/dashboard-page.tsx',
      'src/templates/pages/sign-in-page/sign-in-page.tsx',
      'src/templates/blocks/app-shell/app-shell.tsx',
    ]) {
      assert.ok(app.has(file), file)
    }
    assert.ok(!app.has('src/mdx.d.ts'))
    assert.ok(!app.has('src/components/site-header.tsx'))
    assert.equal(appManifest.dependencies['@atom63/mdx'], undefined)
    assert.equal(appManifest.devDependencies['@mdx-js/rollup'], undefined)
    assert.doesNotMatch(app.get('vite.config.ts'), /mdx/)
    assert.match(app.get('src/app.ts'), /title: 'My app'/)
  })

  it('lists every package the copied templates import', () => {
    const app = planProject({ name: 'my-app', kind: 'app', date: '2026-09-25' })
    const appManifest = JSON.parse(app.get('package.json'))
    for (const [file, source] of app) {
      if (!file.startsWith('src/templates/')) continue
      for (const [, specifier] of source.matchAll(/from '([^.][^']*)'/g)) {
        const name = specifier.startsWith('@')
          ? specifier.split('/').slice(0, 2).join('/')
          : specifier.split('/')[0]
        assert.ok(appManifest.dependencies[name], `${file} imports ${name}`)
      }
    }
  })

  it('writes the portfolio kind with its modules and the chat panel', () => {
    const portfolio = planProject({ name: 'my-portfolio', kind: 'portfolio', date: '2026-09-25' })
    const portfolioManifest = JSON.parse(portfolio.get('package.json'))
    for (const file of [
      'src/router.tsx',
      'src/portfolio.config.ts',
      'src/pages/project-page.tsx',
      'src/pages/timeline.tsx',
      'src/pages/resume.tsx',
      'src/content/projects/night-trip-planner.mdx',
      'src/content/writing/designing-for-interruptions.mdx',
      'src/modules/assistant/transport.ts',
      'src/modules/slides/slides-pages.tsx',
      'src/modules/widgets/widget-board.tsx',
      'src/modules/dock/dock.tsx',
      'src/templates/blocks/chat-panel/chat-panel.tsx',
      'public/plates/hero.svg',
    ]) {
      assert.ok(portfolio.has(file), file)
    }
    assert.ok(!portfolio.has('src/content/posts.ts'))
    assert.match(portfolio.get('src/portfolio.config.ts'), /title: 'My portfolio'/)
    // The assistant is on by default; every other module is off.
    assert.match(portfolio.get('src/portfolio.config.ts'), /assistant: true,/)
    for (const module of ['slides', 'widgetBoard', 'dock']) {
      assert.match(portfolio.get('src/portfolio.config.ts'), new RegExp(`${module}: false,`))
    }
    assert.equal(
      portfolioManifest.dependencies['@atom63/agent'],
      resolveVersions()['@atom63/agent']
    )
    assert.ok(portfolioManifest.dependencies['@atom63/widgets'])
    assert.ok(portfolioManifest.dependencies['@atom63/mdx'])
    assert.match(portfolio.get('README.md'), /## Modules/)
    assert.match(portfolio.get('README.md'), /## The creative layer/)
  })

  it('hands atom63 check to the agents and to git', () => {
    assert.equal(manifest.scripts.check, 'atom63 check')
    assert.equal(manifest.scripts.prepare, 'node .githooks/install.mjs')
    assert.equal(manifest.devDependencies['@atom63/cli'], resolveVersions()['@atom63/cli'])
    const hooks = {
      '.claude/settings.json': json => json.hooks.PostToolUse[0].hooks[0].command,
      '.codex/hooks.json': json => json.hooks.PostToolUse[0].hooks[0].command,
      '.cursor/hooks.json': json => json.hooks.afterFileEdit[0].command,
    }
    for (const [file, command] of Object.entries(hooks)) {
      assert.match(command(JSON.parse(files.get(file))), /atom63 hook (claude|codex|cursor)$/, file)
    }
    assert.match(files.get('.githooks/pre-commit'), /atom63 check --staged && pnpm typecheck/)
    assert.match(files.get('AGENTS.md'), /`pnpm check` and `pnpm build` must pass/)
  })

  it('refuses an unknown kind', () => {
    assert.throws(() => planProject({ name: 'x', kind: 'shop' }), /Unknown kind "shop"/)
  })
})

describe('names', () => {
  it('derives an npm-safe name and a title', () => {
    assert.equal(packageName('/tmp/My Site!'), 'my-site')
    assert.equal(titleFromName('my-new_site'), 'My new site')
  })
})

describe('writeProject', () => {
  const directory = mkdtempSync(path.join(tmpdir(), 'atom63-create-test-'))
  after(() => rmSync(directory, { recursive: true, force: true }))

  it('writes into an empty directory and refuses a non-empty one', () => {
    const target = path.join(directory, 'app')
    writeProject(target, new Map([['src/a.txt', 'a']]))
    assert.equal(readFileSync(path.join(target, 'src/a.txt'), 'utf8'), 'a')
    writeFileSync(path.join(directory, 'taken.txt'), 'x')
    assert.throws(() => writeProject(directory, new Map([['b.txt', 'b']])), /not empty/)
  })

  it('turns on the pre-commit hook only where it owns the git setting', () => {
    const install = files.get('.githooks/install.mjs')
    // Isolated from the machine's git config, which may set a global hooks path.
    const env = {
      ...process.env,
      GIT_CONFIG_GLOBAL: path.join(directory, 'none'),
      GIT_CONFIG_NOSYSTEM: '1',
    }
    const at = dir => {
      writeProject(dir, new Map([['.githooks/install.mjs', install]]))
      return {
        git: (...args) => execFileSync('git', args, { cwd: dir, env, encoding: 'utf8' }).trim(),
        prepare: () =>
          execFileSync(process.execPath, ['.githooks/install.mjs'], {
            cwd: dir,
            env,
            encoding: 'utf8',
          }),
      }
    }

    const own = at(path.join(directory, 'own'))
    assert.match(own.prepare(), /Not a git repository yet/)
    own.git('init', '-q')
    assert.match(own.prepare(), /Turned on \.githooks\/pre-commit/)
    assert.equal(own.git('config', '--get', 'core.hooksPath'), '.githooks')

    const husky = at(path.join(directory, 'husky'))
    husky.git('init', '-q')
    husky.git('config', 'core.hooksPath', '.husky')
    assert.match(
      husky.prepare(),
      /already \.husky; .*: pnpm exec atom63 check --staged && pnpm typecheck$/m
    )
    assert.equal(husky.git('config', '--get', 'core.hooksPath'), '.husky')

    const parent = path.join(directory, 'monorepo')
    mkdirSync(parent)
    execFileSync('git', ['init', '-q'], { cwd: parent, env })
    const nested = at(path.join(parent, 'apps/web'))
    assert.match(
      nested.prepare(),
      /inside the git repository at .*monorepo; .*: cd apps\/web && pnpm exec atom63 check --staged/
    )
    assert.throws(() => nested.git('config', '--get', 'core.hooksPath'))
  })

  it('makes the git hooks executable', () => {
    const target = path.join(directory, 'hooks')
    writeProject(target, new Map([['.githooks/pre-commit', '#!/bin/sh\n']]))
    assert.equal(statSync(path.join(target, '.githooks/pre-commit')).mode & 0o111, 0o111)
  })
})
