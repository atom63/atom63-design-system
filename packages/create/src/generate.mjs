/**
 * Plans and writes a new Atom63 project: the shared base plus the files of
 * one kind, with package.json built here so every version comes from this
 * repo (the design system packages at their released versions, everything
 * else as the repo pins it).
 */
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { agentsBlock } from '@atom63/cli/agents-md'

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const repoRoot = path.resolve(packageRoot, '../..')
const starterRoot = path.join(packageRoot, 'starter')

/**
 * The layers each kind is built from, in order; a later layer's file replaces
 * an earlier one at the same path. `base` is what every app shares; `content`
 * adds MDX and the site header and footer.
 */
const kindLayers = {
  site: ['base', 'content', 'site'],
  docs: ['base', 'content', 'docs'],
  app: ['base', 'app'],
  portfolio: ['base', 'content', 'portfolio'],
}

/**
 * The page templates a kind starts from. They are copied, with the blocks
 * they use, from the agent index into `src/templates`, keeping the
 * `pages/<id>/` and `blocks/<id>/` layout as `atom63 copy` does.
 */
const kindTemplates = {
  app: ['dashboard-page', 'list-page', 'settings-page', 'onboarding-page', 'sign-in-page'],
  portfolio: ['chat-panel'],
}

export const kinds = Object.keys(kindLayers)

const atom63Packages = {
  '@atom63/agent': 'packages/agent',
  '@atom63/cli': 'packages/cli',
  '@atom63/eslint-plugin': 'packages/eslint-plugin',
  '@atom63/mdx': 'packages/mdx',
  '@atom63/styles': 'packages/styles',
  '@atom63/ui-foundation': 'packages/ui-foundation',
  '@atom63/ui-react': 'packages/ui-react',
  '@atom63/widgets': 'packages/widgets',
}

/**
 * Packages the starter needs that no workspace package uses, so the repo has
 * no range to copy. Keep this list short, and check a new entry against npm.
 */
const starterOnly = {
  // shadcn's `init` normally installs it; every shadcn component imports it.
  'class-variance-authority': '^0.7.1',
}

/** The packages each layer adds. */
const layerPackages = {
  base: {
    dependencies: [
      '@atom63/styles',
      '@atom63/ui-foundation',
      '@atom63/ui-react',
      '@tanstack/react-router',
      'class-variance-authority',
      'clsx',
      'lucide-react',
      'react',
      'react-dom',
      'tailwind-merge',
    ],
    devDependencies: [
      '@atom63/cli',
      '@atom63/eslint-plugin',
      '@tailwindcss/vite',
      '@types/react',
      '@types/react-dom',
      '@vitejs/plugin-react',
      'eslint',
      'tailwindcss',
      'typescript',
      'typescript-eslint',
      'vite',
    ],
  },
  content: {
    dependencies: ['@atom63/mdx', '@mdx-js/react'],
    devDependencies: [
      '@mdx-js/rollup',
      'remark-frontmatter',
      'remark-gfm',
      'remark-mdx-frontmatter',
    ],
  },
  portfolio: {
    dependencies: ['@atom63/agent', '@atom63/widgets'],
    devDependencies: [],
  },
}

const allPackages = Object.values(layerPackages).flatMap(layer => [
  ...layer.dependencies,
  ...layer.devDependencies,
])

const readJson = relative => JSON.parse(readFileSync(path.join(repoRoot, relative), 'utf8'))

/** `catalog:` entries from pnpm-workspace.yaml. */
function catalog() {
  const source = readFileSync(path.join(repoRoot, 'pnpm-workspace.yaml'), 'utf8')
  const block = /^catalog:\n((?: {2}.+\n)+)/m.exec(source)
  if (!block) throw new Error('pnpm-workspace.yaml has no catalog')
  return Object.fromEntries(
    [...block[1].matchAll(/^ {2}'?([^':]+)'?:\s*(.+)$/gm)].map(([, name, range]) => [
      name,
      range.trim(),
    ])
  )
}

/**
 * The version range for each dependency. Design system packages use their
 * exact version: only the release that publishes them changes it. Other
 * packages use the range this repo already tests with; an exact pin becomes
 * a caret range so the app can take patch fixes.
 */
/**
 * The published package carries the versions in `versions.json`, written from
 * this repo at pack time (`prepack`), because the repo files they come from
 * do not ship. In the repo, the versions come from the repo.
 */
const bakedVersionsPath = path.join(packageRoot, 'versions.json')

export function resolveVersions() {
  if (!existsSync(path.join(repoRoot, 'pnpm-workspace.yaml')) && existsSync(bakedVersionsPath)) {
    return JSON.parse(readFileSync(bakedVersionsPath, 'utf8'))
  }
  return versionsFromRepo()
}

/** Write the versions a published starter installs (the package's `prepack`). */
export function bakeVersions() {
  const versions = versionsFromRepo()
  writeFileSync(bakedVersionsPath, `${JSON.stringify(versions, null, 2)}\n`)
  return versions
}

function versionsFromRepo() {
  const pinned = catalog()
  const docs = readJson('apps/docs/package.json')
  const rootManifest = readJson('package.json')
  const sources = [
    { ...docs.dependencies, ...docs.devDependencies },
    { ...rootManifest.dependencies, ...rootManifest.devDependencies },
  ]
  const versions = {}
  for (const name of allPackages) {
    if (atom63Packages[name]) {
      versions[name] = readJson(`${atom63Packages[name]}/package.json`).version
      continue
    }
    let range = sources.map(source => source[name]).find(value => value && value !== 'catalog:')
    range ??= pinned[name] ?? starterOnly[name]
    if (!range) throw new Error(`No version for ${name} in this repo`)
    versions[name] = /^\d/.test(range) ? `^${range}` : range
  }
  return versions
}

function listFiles(directory, prefix = '') {
  if (!existsSync(directory)) return []
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name
    return entry.isDirectory()
      ? listFiles(path.join(directory, entry.name), relative)
      : [{ relative, source: path.join(directory, entry.name) }]
  })
}

/** The template files for `ids` and every block they use, keyed by their path in the project. */
export function templateFiles(ids) {
  const index = createRequire(import.meta.url)('@atom63/cli/agent-index.json')
  const byId = new Map(index.templates.map(entry => [entry.id, entry]))
  const seen = new Map()
  const visit = id => {
    const entry = byId.get(id)
    if (!entry) throw new Error(`No template "${id}" in the agent index`)
    if (seen.has(id)) return
    seen.set(id, entry)
    for (const block of entry.blocksUsed) visit(block)
  }
  for (const id of ids) visit(id)
  return new Map(
    [...seen.values()].flatMap(entry =>
      entry.files.map(file => [`src/templates/${file.path}`, file.source])
    )
  )
}

/** A package name from the directory name: lowercase, npm-safe. */
export function packageName(directory) {
  const base = path.basename(path.resolve(directory))
  const name = base
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^[._-]+|[-]+$/g, '')
  if (!name) throw new Error(`Cannot derive a package name from "${directory}"`)
  return name
}

/** "my-new-site" → "My new site". */
export function titleFromName(name) {
  const words = name.replace(/[-_.]+/g, ' ').trim()
  return words[0].toUpperCase() + words.slice(1)
}

/**
 * Every file of the new project, keyed by its path in the project.
 * @param {{ name: string, kind?: string, title?: string, date?: string, versions?: Record<string, string> }} options
 */
export function planProject({ name, kind = 'site', title = titleFromName(name), date, versions }) {
  if (!kinds.includes(kind)) {
    throw new Error(`Unknown kind "${kind}". Choose one of: ${kinds.join(', ')}`)
  }
  const resolved = versions ?? resolveVersions()
  const today = date ?? new Date().toISOString().slice(0, 10)
  const fill = text => text.replaceAll('{{title}}', title).replaceAll('{{date}}', today)

  const files = new Map()
  const layers = kindLayers[kind]
  for (const layer of layers) {
    for (const { relative, source } of listFiles(path.join(starterRoot, layer))) {
      // npm drops .gitignore from published packages, so the template stores dot files and
      // folders (_gitignore, _claude/, _githooks/) with an underscore in place of the dot.
      const target = relative.replace(/^_/, '.')
      files.set(target, fill(readFileSync(source, 'utf8')))
    }
  }

  for (const [target, source] of templateFiles(kindTemplates[kind] ?? [])) {
    files.set(target, source)
  }

  const pick = field =>
    Object.fromEntries(
      layers
        .flatMap(layer => layerPackages[layer]?.[field] ?? [])
        .sort()
        .map(dependency => [dependency, resolved[dependency]])
    )
  const manifest = {
    name,
    version: '0.0.0',
    private: true,
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'tsc --noEmit && vite build',
      typecheck: 'tsc --noEmit',
      lint: 'eslint .',
      check: 'atom63 check',
      // Runs the pre-commit hook in .githooks; outside a git repository there is nothing to set.
      prepare: 'git config core.hooksPath .githooks || exit 0',
      preview: 'vite preview',
    },
    dependencies: pick('dependencies'),
    devDependencies: pick('devDependencies'),
  }
  files.set('package.json', `${JSON.stringify(manifest, null, 2)}\n`)
  files.set(
    'AGENTS.md',
    `# ${title}\n\n${files.get('AGENTS.md') ?? ''}${agentsBlock({ variant: 'docs' })}\n`
  )
  return new Map([...files].sort(([left], [right]) => left.localeCompare(right)))
}

/** Write a planned project into `directory`, which must be missing or empty. */
export function writeProject(directory, files) {
  if (existsSync(directory) && readdirSync(directory).length > 0) {
    throw new Error(`${directory} is not empty. Choose a new directory.`)
  }
  for (const [relative, content] of files) {
    const target = path.join(directory, relative)
    mkdirSync(path.dirname(target), { recursive: true })
    writeFileSync(target, content)
    // Git runs a hook only when it is executable.
    if (relative.startsWith('.githooks/')) chmodSync(target, 0o755)
  }
}
