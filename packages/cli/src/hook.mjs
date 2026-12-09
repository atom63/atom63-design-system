/**
 * `atom63 hook <tool>`: the after-edit hook for a coding agent. It reads the
 * hook payload the agent writes on stdin, runs `atom63 check` on the files the
 * edit touched, and hands the report back in the form that agent reads, so the
 * agent fixes a finding in its next step. A clean edit says nothing.
 *
 * - `claude` (Claude Code, `PostToolUse` on `Edit|Write`): the path is
 *   `tool_input.file_path`; a failure exits 2 with the report on stderr, which
 *   Claude Code shows the model.
 * - `codex` (Codex, `PostToolUse` on `apply_patch`): the payload carries only
 *   the patch text (`tool_input.command`), so the paths come from its
 *   `*** Add File:`, `*** Update File:` and `*** Move to:` lines; a failure
 *   prints `{ decision: "block", reason }`, which replaces the tool result.
 * - `cursor` (Cursor, `afterFileEdit`): the path is the payload's
 *   `file_path`; a failure prints `{ additional_context }` (and the report on
 *   stderr, for Cursor's hook log) and exits 0. Cursor
 *   documents no output for `afterFileEdit`, so whether the agent reads it
 *   depends on the Cursor version; `pnpm check` and the pre-commit hook still
 *   catch what it misses.
 *
 * A payload it cannot read, or one that names no file on disk in the project, passes: a hook
 * must not stop an agent over its own plumbing. A check that cannot run (no
 * ESLint, no plugin) is handed back like a finding, so it is not mistaken for
 * a pass.
 */
import { existsSync, realpathSync } from 'node:fs'
import path from 'node:path'

import { check } from './check.mjs'
import { AtomError } from './core.mjs'
import { formatEnvelope } from './format.mjs'

export const hookTools = ['claude', 'codex', 'cursor']

/** The paths in a Codex `apply_patch` patch. */
export function patchPaths(patch) {
  return [...patch.matchAll(/^\*\*\* (?:Add File|Update File|Move to): (.+)$/gm)].map(([, file]) =>
    file.trim()
  )
}

const asObject = value => {
  if (typeof value !== 'string') return value ?? {}
  try {
    return JSON.parse(value)
  } catch {
    return {}
  }
}

/** The files an edit touched, from one agent's hook payload. */
export function editedFiles(tool, payload) {
  const input = asObject(payload.tool_input)
  if (tool === 'codex') {
    const patch = typeof payload.tool_input === 'string' ? payload.tool_input : input.command
    return typeof patch === 'string' ? patchPaths(patch) : []
  }
  const file = tool === 'cursor' ? payload.file_path : input.file_path
  return typeof file === 'string' && file ? [file] : []
}

/**
 * Run the hook for `tool` on the raw stdin text.
 * @returns {Promise<{ exitCode: number, stdout: string, stderr: string }>}
 */
export async function runHook(tool, stdin, { cwd = process.cwd(), commands }) {
  const pass = { exitCode: 0, stdout: '', stderr: '' }
  let payload
  try {
    payload = JSON.parse(stdin)
  } catch {
    return pass
  }
  // An agent may also edit files outside the project (notes, other repositories): not ours to check.
  const root = realpathSync(cwd)
  const paths = editedFiles(tool, payload ?? {}).filter(file => {
    const target = path.resolve(cwd, file)
    return existsSync(target) && !path.relative(root, realpathSync(target)).startsWith('..')
  })
  if (paths.length === 0) return pass
  let text
  try {
    const report = await check({ cwd, paths, commands })
    if (report.data.ok) return pass
    text = formatEnvelope(report)
  } catch (error) {
    if (!(error instanceof AtomError)) throw error
    text = formatEnvelope(error.toEnvelope())
  }
  if (tool === 'claude') return { exitCode: 2, stdout: '', stderr: `${text}\n` }
  if (tool === 'codex') {
    return { ...pass, stdout: `${JSON.stringify({ decision: 'block', reason: text })}\n` }
  }
  // Exit 0: Cursor reads exit 2 as a permission deny, which means nothing after an edit.
  return {
    exitCode: 0,
    stdout: `${JSON.stringify({ additional_context: text })}\n`,
    stderr: `${text}\n`,
  }
}
