/**
 * Every rule in this plugin reports findings of a pure function over the file
 * text (the functions in `src/core`, shared with the design system's own
 * checks). `defineRule` turns such a function into an ESLint rule that
 * reports at the finding's line, with an optional per-file baseline.
 *
 * Baseline: `["error", { "baseline": { "src/legacy.tsx": 3 } }]` lets a file
 * keep that many findings while it is paid down. A file over its count reports
 * every finding; a file under it reports one message asking to lower the
 * count, so the number only goes down. Paths are relative to ESLint's cwd.
 * `atom63-lint-baseline` writes the counts from ESLint's JSON output.
 */
import path from 'node:path'

const baselineSchema = {
  type: 'object',
  properties: {
    baseline: { type: 'object', additionalProperties: { type: 'integer', minimum: 0 } },
  },
  additionalProperties: false,
}

/** Results of an expensive scan, once per file however many rules read it. */
export function perFile(scan) {
  const cache = new WeakMap()
  return sourceCode => {
    if (!cache.has(sourceCode)) cache.set(sourceCode, scan(sourceCode.text, sourceCode))
    return cache.get(sourceCode)
  }
}

/** The whole of a 1-based line, without its indent, as an ESLint location. */
export function lineLoc(sourceCode, line) {
  const text = sourceCode.lines[line - 1] ?? ''
  const column = text.length - text.trimStart().length
  return { start: { line, column }, end: { line, column: text.length } }
}

/**
 * @param {{
 *   description: string,
 *   message: string,
 *   type?: 'problem' | 'suggestion',
 *   fixable?: 'code',
 *   find: (sourceCode: import('eslint').SourceCode, context: import('eslint').Rule.RuleContext) => { line: number, data?: Record<string, string>, range?: [number, number], fix?: string }[],
 * }} spec
 * @returns {import('eslint').Rule.RuleModule}
 */
export function defineRule({ description, message, type = 'problem', fixable, find }) {
  return {
    meta: {
      type,
      docs: {
        description,
        url: 'https://github.com/atom63/atom63-design-system/tree/main/packages/eslint-plugin#rules',
      },
      ...(fixable ? { fixable } : {}),
      messages: {
        finding: message,
        underBaseline:
          '{{file}} has {{count}} of the {{allowed}} findings its baseline allows for this rule. Lower its baseline to {{count}} so it only shrinks.',
      },
      schema: [baselineSchema],
    },
    create(context) {
      return {
        'Program:exit'(program) {
          const { sourceCode } = context
          const findings = find(sourceCode, context)
          const file = path.relative(context.cwd, context.filename).split(path.sep).join('/')
          const allowed = context.options[0]?.baseline?.[file] ?? 0
          if (findings.length > 0 && findings.length <= allowed) {
            if (findings.length < allowed) {
              context.report({
                node: program,
                messageId: 'underBaseline',
                data: { file, count: String(findings.length), allowed: String(allowed) },
              })
            }
            return
          }
          if (findings.length === 0 && allowed > 0) {
            context.report({
              node: program,
              messageId: 'underBaseline',
              data: { file, count: '0', allowed: String(allowed) },
            })
            return
          }
          for (const finding of findings) {
            context.report({
              loc: finding.range
                ? {
                    start: sourceCode.getLocFromIndex(finding.range[0]),
                    end: sourceCode.getLocFromIndex(finding.range[1]),
                  }
                : lineLoc(sourceCode, finding.line),
              messageId: 'finding',
              data: finding.data ?? {},
              ...(finding.fix !== undefined && finding.range
                ? { fix: fixer => fixer.replaceTextRange(finding.range, finding.fix) }
                : {}),
            })
          }
        },
      }
    },
  }
}
