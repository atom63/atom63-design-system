/**
 * `atom63 check`: holds a project that builds on Atom63 to the system's rules
 * in one pass, with one report and one exit code, so an agent hook, a
 * pre-commit hook and a person all run the same thing.
 *
 * - `lint`: the project's own ESLint with its own config (the starter's
 *   applies `@atom63/eslint-plugin`), on scripts. `unknown-token` there covers
 *   undefined `--a63-*` names in scripts.
 * - `css`: the plugin's craft scanner on stylesheets, the scan
 *   `atom63-craft-css` runs, including `unknown-token`. A name the project's
 *   own stylesheets declare is not unknown. A rule is a warning where the
 *   plugin's `recommended` config makes it one, an error otherwise.
 * - `command`: every `atom63 <command>` written in a code span or block of the
 *   project's Markdown must be a command this CLI has, and its `--flags` flags
 *   of that command, so the docs an agent reads cannot teach it a command
 *   that fails.
 *
 * - `policies`: the composition policies (`packages/design/policies`), each
 *   with its budget, the lint findings that hold it here, or that only a
 *   render or a review can hold it, so a report never implies a budget was
 *   checked when it was not.
 *
 * The scanners are resolved from the project, so the check uses the same
 * versions as `pnpm lint`. When one it needs is missing, the check fails with
 * `check.missing_dependency` rather than skip a part. It reports and never fixes.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { AtomError } from './core.mjs'

const SKIP = /^(?:node_modules|dist|build|coverage)$|^\./
const SCRIPT = /\.[cm]?[jt]sx?$/
const STYLE = /\.css$/
const DOC = /\.mdx?$/

/** Every file under `target` (a file or a directory), skipping dependencies, output and dot folders. */
function walk(target) {
  if (!existsSync(target)) return []
  if (statSync(target).isFile()) return [target]
  return readdirSync(target, { withFileTypes: true }).flatMap(entry =>
    SKIP.test(entry.name) ? [] : walk(path.join(target, entry.name))
  )
}

const git = (cwd, args) => {
  try {
    // -z: NUL-separated and unquoted, so a non-ASCII name (`src/页面.css`) arrives as written.
    return execFileSync('git', [...args, '-z'], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    })
      .split('\0')
      .filter(Boolean)
  } catch {
    throw new AtomError(
      'check.no_git',
      `${cwd} is not in a git repository, so --changed and --staged have no files to read.`
    )
  }
}

/** The files to check: the given paths, git's changed or staged files, or null for the whole project. */
function selectFiles({ cwd, paths, changed, staged }) {
  if (staged)
    return git(cwd, ['diff', '--cached', '--name-only', '--relative', '--diff-filter=ACMR'])
  if (changed) {
    return [
      ...git(cwd, ['diff', '--cached', '--name-only', '--relative', '--diff-filter=ACMR']),
      ...git(cwd, ['ls-files', '--modified', '--others', '--exclude-standard']),
    ]
  }
  return paths.length > 0 ? paths : null
}

/** Import a module the project depends on, or null when it does not. */
async function importFromProject(cwd, specifier) {
  try {
    const resolved = createRequire(path.join(cwd, 'package.json')).resolve(specifier)
    return await import(pathToFileURL(resolved).href)
  } catch (error) {
    if (error?.code === 'MODULE_NOT_FOUND' || error?.code === 'ERR_PACKAGE_PATH_NOT_EXPORTED')
      return null
    throw error
  }
}

/** A part of the check that cannot run fails the check: a skipped rule must not read as a pass. */
const missing = (what, install) =>
  new AtomError(
    'check.missing_dependency',
    `atom63 check needs ${what} in this project to check its ${install}. Install it (pnpm add -D ${what}) and run the check again.`
  )

async function lint(cwd, files) {
  const scripts = (files ?? walk(cwd)).filter(file => SCRIPT.test(file))
  if (scripts.length === 0) return { findings: [], checked: 0 }
  const eslintModule = await importFromProject(cwd, 'eslint')
  if (!eslintModule) throw missing('eslint', 'scripts')
  const eslint = new eslintModule.ESLint({ cwd })
  let targets = ['.']
  if (files) {
    const ignored = await Promise.all(scripts.map(file => eslint.isPathIgnored(file)))
    targets = scripts.filter((_, position) => !ignored[position])
    if (targets.length === 0) return { findings: [], checked: 0 }
  }
  let results
  try {
    results = await eslint.lintFiles(targets)
  } catch (error) {
    // No eslint.config.js, or a config that does not load.
    throw new AtomError(
      'check.lint_failed',
      `ESLint could not lint this project: ${error.message.split('\n')[0]}`
    )
  }
  return {
    checked: results.length,
    findings: results.flatMap(result =>
      result.messages.map(message => ({
        kind: 'lint',
        rule: message.ruleId ?? 'parse',
        file: result.filePath,
        line: message.line ?? 0,
        message: message.message,
        severity: message.severity === 2 ? 'error' : 'warning',
      }))
    ),
  }
}

async function css(cwd, files) {
  const targets = (files ?? walk(cwd)).filter(file => STYLE.test(file))
  if (targets.length === 0) return { findings: [], checked: 0 }
  const craft = await importFromProject(cwd, '@atom63/eslint-plugin/core/craft')
  const plugin = await importFromProject(cwd, '@atom63/eslint-plugin')
  if (!craft || !plugin) throw missing('@atom63/eslint-plugin', 'stylesheets')
  const require = createRequire(path.join(cwd, 'package.json'))
  const data = JSON.parse(readFileSync(require.resolve('@atom63/eslint-plugin/rule-data'), 'utf8'))

  // Names any of the project's stylesheets declare count as known, even when only some are checked.
  const known = new Set(data.knownTokens)
  for (const file of walk(cwd).filter(file => STYLE.test(file))) {
    for (const name of craft.declaredTokens(readFileSync(file, 'utf8'))) known.add(name)
  }
  const tiers = new Map(Object.entries(data.tiers))
  const severity = {}
  for (const config of plugin.default.configs.recommended) {
    for (const [rule, level] of Object.entries(config.rules ?? {})) {
      severity[rule.replace(/^atom63\//, '')] = [level].flat()[0]
    }
  }

  const findings = targets.flatMap(file =>
    craft.scanCss(readFileSync(file, 'utf8'), { knownTokens: known, tiers }).map(found => {
      const name = found.match.replace(/:$/, '')
      const hint =
        data.nearestPublic[name] && !found.match.endsWith(':')
          ? ` Use ${data.nearestPublic[name]} (same value).`
          : data.publicHints[name]
            ? ` Closest public choice: ${data.publicHints[name]} (its value differs).`
            : ''
      return {
        kind: 'css',
        rule: found.rule,
        file,
        line: found.line,
        message: `${found.match}${hint}`,
        severity: severity[found.rule] === 'warn' ? 'warning' : 'error',
      }
    })
  )
  return { findings, checked: targets.length }
}

/**
 * `atom63 <command> [--flag]` written in a code span or fenced block of a
 * Markdown file, checked against the command table. Prose ("the atom63 CLI")
 * is not a command and is not read.
 */
export function replayCommands(markdown, known) {
  const findings = []
  const lineOf = offset => markdown.slice(0, offset).split('\n').length
  const code = /```[^\n]*\n([\s\S]*?)```|`([^`\n]+)`/g
  let block
  while ((block = code.exec(markdown))) {
    const text = block[1] ?? block[2]
    const start = block.index + block[0].indexOf(text)
    // `pnpm create atom63 <dir>` and `npm init atom63 <dir>` run the create package, not this CLI.
    const call = /(?:^|[\s(;&|$])(?<!(?:create|init)[ \t]+)atom63[ \t]+([a-z][\w-]*)([^\n;&|)]*)/g
    let found
    while ((found = call.exec(text))) {
      const [, name, rest] = found
      const line = lineOf(start + found.index)
      const flags = known.get(name)
      if (!flags) {
        findings.push({
          rule: 'unknown-command',
          line,
          message: `atom63 ${name} is not a command. Run atom63 manifest for the list.`,
        })
        continue
      }
      // A dashed name of two or more words is a CSS variable argument, not a flag.
      for (const [, flag] of rest.matchAll(/(?:^|\s)--([a-z][a-z0-9]*)(?=[\s=`]|$)/g)) {
        if (!flags.has(flag)) {
          findings.push({
            rule: 'unknown-flag',
            line,
            message: `atom63 ${name} has no --${flag} flag. Run atom63 manifest for its flags.`,
          })
        }
      }
    }
  }
  return findings
}

function commandsIn(cwd, files, known) {
  const targets = (files ?? walk(cwd)).filter(file => DOC.test(file))
  const findings = targets.flatMap(file =>
    replayCommands(readFileSync(file, 'utf8'), known).map(found => ({
      kind: 'command',
      file,
      severity: 'error',
      ...found,
    }))
  )
  return { findings, checked: targets.length }
}

/**
 * The composition policies as this check holds them: a policy with a lint check
 * counts that rule's findings; one held only by a render (`runtime`) or a
 * review (`rubric`) is listed as unchecked here, with what holds it in the
 * design system. Null when the project's plugin predates the policies.
 */
async function policies(cwd, findings) {
  const data = await importFromProject(cwd, '@atom63/eslint-plugin/core/policies')
  if (!data) return null
  return data.compositionPolicies.map(policy => {
    const lint = policy.checks.filter(check => check.kind === 'lint' && !check.planned)
    const rules = new Set(lint.map(check => `atom63/${check.name}`))
    return {
      id: policy.id,
      scope: policy.scope,
      budget: policy.budget,
      ...(policy.max === undefined ? {} : { max: policy.max }),
      checked: lint.length > 0,
      ...(lint.length > 0
        ? { findings: findings.filter(finding => rules.has(finding.rule)).length }
        : {
            heldBy: policy.checks
              .filter(check => !check.planned)
              .map(check => `${check.kind} ${check.name}`),
          }),
    }
  })
}

/**
 * Check a project. `commands` is the command table (name and flags), passed in
 * so the replay checks against exactly what this CLI accepts.
 */
export async function check({
  cwd = process.cwd(),
  paths = [],
  changed = false,
  staged = false,
  commands,
}) {
  // Real paths on both sides, so a path through a symlink (macOS /var → /private/var) reports
  // relative to the project rather than climbing out of it.
  cwd = realpathSync(cwd)
  const explicit = [paths].flat().filter(Boolean)
  const fromGit = changed || staged
  const outside = file => path.relative(cwd, file).startsWith('..')
  if (!fromGit) {
    const absent = explicit.filter(file => !existsSync(path.resolve(cwd, file)))
    if (absent.length > 0) {
      throw new AtomError('check.path_not_found', `No such file or directory: ${absent.join(', ')}`)
    }
    const away = explicit.filter(file => outside(realpathSync(path.resolve(cwd, file))))
    if (away.length > 0) {
      throw new AtomError(
        'check.path_outside_project',
        `Outside the project at ${cwd}: ${away.join(', ')}. Run atom63 check from that file's project.`
      )
    }
  }
  const selected = selectFiles({ cwd, paths: explicit, changed, staged })
  // A path named on the command line is always checked, in a dot folder too. A file git lists
  // can be gone from disk (deleted, unstaged), outside the project, or in a folder the
  // whole-project walk skips (node_modules, dist, dot folders) when it is not ignored: skip it.
  const skipped = file =>
    outside(file) ||
    path
      .relative(cwd, file)
      .split(path.sep)
      .some(part => SKIP.test(part))
  const files = selected
    ? [
        ...new Set(
          selected.flatMap(file => {
            const target = path.resolve(cwd, file)
            if (!existsSync(target)) return []
            const real = realpathSync(target)
            return fromGit && skipped(real) ? [] : walk(real)
          })
        ),
      ]
    : null

  const known = new Map(
    commands.map(command => [command.name, new Set(['json', ...command.flags.map(f => f.name)])])
  )
  known.set('mcp', new Set())
  known.set('help', new Set())
  known.set('hook', new Set())

  const parts = [await lint(cwd, files), await css(cwd, files), commandsIn(cwd, files, known)]
  const relative = file => path.relative(cwd, file).split(path.sep).join('/')
  const findings = parts
    .flatMap(part => part.findings ?? [])
    .map(finding => ({ ...finding, file: relative(path.resolve(cwd, finding.file)) }))
    .sort((left, right) => left.file.localeCompare(right.file) || left.line - right.line)
  const errors = findings.filter(finding => finding.severity === 'error').length
  return {
    type: 'check.report',
    data: {
      ok: errors === 0,
      scope: staged ? 'staged' : changed ? 'changed' : selected ? 'paths' : 'project',
      checked: {
        scripts: parts[0].checked ?? 0,
        stylesheets: parts[1].checked ?? 0,
        docs: parts[2].checked,
      },
      errors,
      warnings: findings.length - errors,
      findings,
      policies: await policies(cwd, findings),
    },
  }
}
