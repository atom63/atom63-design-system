import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const packageRoot = path.resolve(scriptDirectory, '..')
const workspaceRoot = path.resolve(packageRoot, '../..')
const generatedDirectory = path.join(packageRoot, 'generated')

const manifestRelativePath = 'packages/styles/generated/atom63.tokens.json'
const generatorRelativePath = 'packages/styles/scripts/generate-token-manifest.mjs'

const sourceDirectories = [
  path.join(packageRoot, 'src/tokens'),
  path.join(packageRoot, 'src/contracts'),
  path.join(packageRoot, 'src/themes'),
]

// Public stability is opt-in: only the tokens src/tokens/public-tier.json lists
// are tier=public and lifecycle=stable. Every other token is tier=internal and
// stays preview.
const publicTierPath = path.join(packageRoot, 'src/tokens/public-tier.json')

async function readPublicTier() {
  const tier = JSON.parse(await readFile(publicTierPath, 'utf8'))
  const tokens = new Map()
  for (const group of tier.groups) {
    for (const [cssVar, token] of Object.entries(group.tokens)) {
      if (tokens.has(cssVar)) throw new Error(`public-tier.json lists ${cssVar} twice`)
      tokens.set(cssVar, { group: group.id, ...token })
    }
  }
  return tokens
}

function toWorkspacePath(filePath) {
  return path.relative(workspaceRoot, filePath).split(path.sep).join('/')
}

async function walkCssFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []

  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await walkCssFiles(entryPath)))
    } else if (entry.name.endsWith('.css')) {
      files.push(entryPath)
    }
  }

  return files
}

function normalizeWhitespace(value) {
  return value.replace(/\s+/g, ' ').trim()
}

function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '')
}

function declarationContexts(source, declarationIndexes) {
  const contexts = new Map()
  const stack = []
  let statementStart = 0
  let cursor = 0

  for (const declarationIndex of declarationIndexes) {
    while (cursor < declarationIndex) {
      const character = source[cursor]

      if (character === '{') {
        stack.push(
          normalizeWhitespace(source.slice(statementStart, cursor).replace(SOURCE_MARK, ''))
        )
        statementStart = cursor + 1
      } else if (character === '}') {
        stack.pop()
        statementStart = cursor + 1
      } else if (character === ';') {
        statementStart = cursor + 1
      }

      cursor += 1
    }

    contexts.set(declarationIndex, [...stack])
  }

  return contexts
}

function inferLayer(sourceFile) {
  if (sourceFile.includes('/contracts/')) return 'contract'
  if (sourceFile.includes('/themes/')) return 'theme'
  if (sourceFile.includes('/tokens/foundation/')) return 'foundation'
  if (sourceFile.endsWith('/tokens/foundation.css')) return 'foundation'
  return 'semantic'
}

function inferType(cssVar, value) {
  const name = cssVar.toLowerCase()

  if (/(^|-)z(-|$)|z-index/.test(name)) return 'z-index'
  if (/shadow/.test(name)) return 'shadow'
  // A backdrop is a backdrop-filter (a blur), whatever surface its name belongs to.
  if (/blur|backdrop/.test(name)) return 'blur'
  if (/radius|rounded/.test(name)) return 'radius'
  if (/motion|duration|eas(e|ing)|transition/.test(name)) return 'motion'
  if (/typography|font|line-height|tracking|letter-spacing/.test(name)) return 'typography'
  if (
    /space|spacing|size|width|height|gap|padding|inset|offset|thickness|stroke|breakpoint|safe-area|target/.test(
      name
    ) ||
    /^-?(?:\d*\.)?\d+(?:px|r?em|%|vh|vw|dvh|svh|lvh|ch|ex|cm|mm|in|pt|pc)?$/.test(value)
  ) {
    return 'dimension'
  }
  if (
    (/border/.test(name) && !/border-(?:width|radius|style)/.test(name)) ||
    /color|foreground|background|surface|text-|brand-|status-|chart-|focus-ring|accent|condition-(?:start|end)|skeleton-(?:base|highlight)|choice-thumb|action-(?:primary|neutral|danger|destructive)/.test(
      name
    ) ||
    /var\(\s*--(?:color|surface|a63-brand)-/.test(value) ||
    /^(#|rgba?\(|hsla?\(|oklch\(|oklab\(|color\(|color-mix\(|transparent$|currentcolor$|white$|black$)/i.test(
      value
    )
  ) {
    return 'color'
  }

  return 'string'
}

// A value the DTCG build wrote in from an inlined file (the Tailwind palette) carries
// the source token's name as `/* --name */`; it stays an alias of that token.
const INLINED = /\/\*\s*(--[a-zA-Z0-9_-]+)\s*\*\//g
const INLINED_MARK = /\s*inlined\((--[a-zA-Z0-9_-]+)\)/g

function extractAliases(value) {
  return [
    ...new Set(
      [...value.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)|inlined\((--[a-zA-Z0-9_-]+)\)/g)].map(
        match => match[1] ?? match[2]
      )
    ),
  ].sort((left, right) => left.localeCompare(right))
}

// ADR 0010 provenance: build-css-from-dtcg.mjs writes `/* source: <file>#<pointer> */` before
// every rule it generates; the marker survives comment stripping so each declaration can
// take the source of the rule it sits in.
const SOURCE_COMMENT = /\/\*\s*source:\s*(\S+)\s*\*\//g
const SOURCE_MARK = /@@source\(([^)]+)\)@@/g
const GENERATED = /^\/\*\s*\n\s*\* Generated from /

/**
 * The source of each declaration: the DTCG file and JSON pointer of the rule a generated file
 * marks, or the hand-written file itself (a `*.native.css` value, listed in native-values.json).
 */
function sourcesOf(css, sourceFile, generated, matches) {
  const marks = [...css.matchAll(SOURCE_MARK)]
  return matches.map(match => {
    // A hand-written token source (native CSS) is written in packages/design/tokens (a theme's in its
    // folder); others are their own.
    if (!generated)
      return sourceFile
        .replace(/^packages\/styles\/src\/tokens\//, 'packages/design/tokens/')
        .replace(
          /^packages\/styles\/src\/themes\/([^/]+)\.native\.css$/,
          'packages/design/tokens/themes/$1/theme.native.css'
        )
        .replace(/^packages\/styles\/src\/(contracts|motion)\//, 'packages/design/tokens/$1/')
    const mark = marks.filter(candidate => candidate.index < match.index).at(-1)
    if (!mark) {
      throw new Error(`${sourceFile}: ${match[1]} sits in a generated rule with no source comment`)
    }
    return mark[1]
  })
}

function parseCssDeclarations(source, sourceFile, publicTier) {
  const generated = GENERATED.test(source)
  const css = stripComments(
    source.replace(INLINED, 'inlined($1)').replace(SOURCE_COMMENT, '@@source($1)@@')
  )
  const declarationPattern = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g
  const matches = [...css.matchAll(declarationPattern)]
  const sources = sourcesOf(css, sourceFile, generated, matches)
  const contexts = declarationContexts(
    css,
    matches.map(match => match.index)
  )
  const layer = inferLayer(sourceFile)

  return matches.map((match, index) => {
    const cssVar = match[1]
    const aliases = extractAliases(match[2])
    const value = normalizeWhitespace(match[2].replace(INLINED_MARK, ''))
    const context = contexts.get(match.index) ?? []
    // Atom63's own cascade layers (`@layer a63.tokens`) are where every token
    // lives, not a condition on it.
    const conditions = context.filter(item => item.startsWith('@') && !/^@layer a63\./.test(item))
    const scope = [...context].reverse().find(item => !item.startsWith('@'))
    const type = inferType(cssVar, value)

    return {
      name: cssVar.slice(2),
      cssVar,
      type,
      value,
      sourceFile,
      source: sources[index],
      layer,
      lifecycle: publicTier.has(cssVar) ? 'stable' : 'preview',
      tier: publicTier.has(cssVar) ? 'public' : 'internal',
      ...(aliases.length > 0 ? { aliases } : {}),
      ...(scope ? { scope } : {}),
      ...(conditions.length > 0 ? { conditions } : {}),
    }
  })
}

function compareEntries(left, right) {
  return (
    left.cssVar.localeCompare(right.cssVar) ||
    left.sourceFile.localeCompare(right.sourceFile) ||
    (left.scope ?? '').localeCompare(right.scope ?? '') ||
    (left.conditions ?? []).join('\u0000').localeCompare((right.conditions ?? []).join('\u0000')) ||
    left.value.localeCompare(right.value)
  )
}

export async function buildTokenManifestOutputs() {
  const sourceFiles = (
    await Promise.all(sourceDirectories.map(directory => walkCssFiles(directory)))
  )
    .flat()
    .sort((left, right) => left.localeCompare(right))

  const publicTier = await readPublicTier()
  const entries = (
    await Promise.all(
      sourceFiles.map(async file =>
        parseCssDeclarations(await readFile(file, 'utf8'), toWorkspacePath(file), publicTier)
      )
    )
  )
    .flat()
    .sort(compareEntries)

  const declared = new Set(entries.map(entry => entry.cssVar))
  const undeclared = [...publicTier.keys()].filter(cssVar => !declared.has(cssVar))
  if (undeclared.length > 0) {
    throw new Error(`public-tier.json lists tokens no source declares: ${undeclared.join(', ')}`)
  }

  const manifest = {
    schemaVersion: 1,
    generatedBy: generatorRelativePath,
    generatedFrom: sourceFiles.map(toWorkspacePath),
    summary: {
      sourceFiles: sourceFiles.length,
      declarations: entries.length,
      uniqueCssVariables: new Set(entries.map(entry => entry.cssVar)).size,
      publicCssVariables: publicTier.size,
    },
    publicTier: Object.fromEntries(
      [...publicTier].sort(([left], [right]) => left.localeCompare(right))
    ),
    entries,
  }

  const prettier = await import('prettier')
  const formatJson = async (relativePath, value) => {
    const outputPath = path.join(workspaceRoot, relativePath)
    const options = (await prettier.resolveConfig(outputPath)) ?? {}
    return prettier.format(`${JSON.stringify(value, null, 2)}\n`, {
      ...options,
      filepath: outputPath,
    })
  }

  return {
    [manifestRelativePath]: await formatJson(manifestRelativePath, manifest),
  }
}

export async function writeTokenManifestFiles() {
  const outputs = await buildTokenManifestOutputs()
  await mkdir(generatedDirectory, { recursive: true })

  for (const [relativePath, content] of Object.entries(outputs)) {
    await writeFile(path.join(workspaceRoot, relativePath), content)
  }

  return outputs
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : undefined
if (invokedPath === fileURLToPath(import.meta.url)) {
  const outputs = await writeTokenManifestFiles()
  const manifest = JSON.parse(outputs[manifestRelativePath])
  process.stdout.write(
    `Generated ${manifest.summary.declarations} token declarations (${manifest.summary.uniqueCssVariables} unique CSS variables, ${manifest.summary.publicCssVariables} public).\n`
  )
}
