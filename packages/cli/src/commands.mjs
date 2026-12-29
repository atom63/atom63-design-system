/**
 * The command table. The CLI, the MCP server and `manifest` are all built
 * from it, so the three can never describe different commands.
 *
 * Each command names its positional arguments and flags with types, and the
 * envelope `type`s it can return. A command with `writes: true` changes files,
 * so the MCP server, whose tools are read-only, leaves it out. `run` receives the index and the parsed
 * input and returns an envelope (or a promise of one), or throws an AtomError. A `variadic` argument
 * takes every remaining argument as a list. `exitCode`, when given, turns an answer into the
 * process exit code (`check` exits 1 on findings).
 */
import { agentsBlock } from './agents-md.mjs'
import { check } from './check.mjs'
import { api, component, docsPage, example, rules, search, searchKinds, token } from './core.mjs'
import { gap, gapKinds } from './gap.mjs'
import { spacing } from './ink.mjs'
import { optical } from './optical-run.mjs'
import { build, copy, template, templateKinds } from './templates.mjs'

export const commands = [
  {
    name: 'search',
    summary: 'Search components, docs pages, story examples and tokens in one ranked list.',
    args: [{ name: 'query', description: 'What you are looking for, in words or by name.' }],
    flags: [
      { name: 'kind', type: 'string', choices: searchKinds, description: 'Only this kind.' },
      { name: 'limit', type: 'number', default: 10, description: 'At most this many results.' },
    ],
    returns: ['search.results'],
    run: (index, { query, kind, limit }) => search(index, query, { kind, limit }),
  },
  {
    name: 'component',
    summary:
      'When to use a component and what to use instead, and how: import line, one line of guidance per variant, size and state where written, contract (axes, defaults, slots, states, behavior), related components and examples.',
    args: [{ name: 'slug', description: 'Component slug, e.g. dialog or segmented-control.' }],
    flags: [],
    returns: ['component.detail'],
    run: (index, { slug }) => component(index, slug),
  },
  {
    name: 'example',
    summary: "A story's code, as a known-good usage sample, with the file's imports.",
    args: [
      { name: 'slug', description: 'Component slug.' },
      { name: 'story', optional: true, description: 'Story export name; defaults to the first.' },
    ],
    flags: [],
    returns: ['example.source'],
    run: (index, { slug, story }) => example(index, slug, story),
  },
  {
    name: 'build',
    summary:
      'A composition kit for an idea: the closest page templates and blocks, the components it needs, the foundation and the rules. For a phone screen, it leads with AppView layout="phone"; for a balance, a price or an amount to send, it adds the display amount. For a dense product screen (a table, an inbox, an issue tracker, an admin dashboard, a file list), it adds compact density. With no idea, the build playbook.',
    args: [
      {
        name: 'idea',
        optional: true,
        description: 'What you are building, e.g. "billing settings page".',
      },
    ],
    flags: [],
    returns: ['build.kit', 'build.playbook'],
    run: (index, { idea }) => build(index, idea),
  },
  {
    name: 'template',
    summary:
      'Page and block templates: with no id, the list; with an id, its source files and those of the blocks it uses (enough to paste: templates ship in no package), the components and packages it uses, and how to copy it.',
    args: [{ name: 'id', optional: true, description: 'Template id, e.g. settings-page.' }],
    flags: [
      { name: 'kind', type: 'string', choices: templateKinds, description: 'Only this kind.' },
    ],
    returns: ['template.list', 'template.detail'],
    run: (index, { id, kind }) => template(index, id, { kind }),
  },
  {
    name: 'copy',
    summary:
      'Copy a template and the blocks it uses into a directory of your project, keeping their layout so the imports resolve. Existing files are left alone.',
    args: [
      { name: 'id', description: 'Template id, e.g. settings-page.' },
      { name: 'dir', description: 'Directory to copy into, e.g. src/templates.' },
    ],
    flags: [{ name: 'force', type: 'boolean', description: 'Overwrite files that already exist.' }],
    returns: ['template.copied'],
    writes: true,
    run: (index, { id, dir, force }) => copy(index, id, dir, { force }),
  },
  {
    name: 'token',
    summary: 'A token by CSS variable, or matching tokens by words: values per scope.',
    args: [{ name: 'query', description: 'e.g. --a63-surface-page, surface-page or "on media".' }],
    flags: [],
    returns: ['token.detail', 'token.results'],
    run: (index, { query }) => token(index, query),
  },
  {
    name: 'api',
    summary:
      'A public API name or an entry point: a JavaScript export with its import line and docs page (for an MDX block, its purpose, an example and its props); an entry point (e.g. @atom63/ui-react/media, @atom63/mdx/blocks) with everything it exports.',
    args: [
      {
        name: 'name',
        description: 'e.g. AtomWidgetCard, MediaLightbox, KeyIdea or @atom63/ui-react/media.',
      },
    ],
    flags: [],
    returns: ['api.detail', 'api.entry'],
    run: (index, { name }) => api(index, name),
  },
  {
    name: 'docs',
    summary: 'A docs page as Markdown.',
    args: [{ name: 'slug', description: 'Page slug, e.g. theme-system.' }],
    flags: [],
    returns: ['docs.page'],
    run: (index, { slug }) => docsPage(index, slug),
  },
  {
    name: 'rules',
    summary: 'The rules to follow when building UI with Atom63, each with its reason.',
    args: [],
    flags: [],
    returns: ['rules'],
    run: () => rules(),
  },
  {
    name: 'spacing',
    summary:
      'Measure the spacing in a screenshot ink to ink: the bands of ink along one axis, the gaps between them in CSS px, and the nearest step of the spacing ladder (4, 8, 16, 24, 32, 48, 64) each gap should land on within 2px. Crop the screenshot to one surface first.',
    args: [{ name: 'file', description: 'A PNG screenshot, e.g. inspector.png.' }],
    flags: [
      {
        name: 'axis',
        type: 'string',
        choices: ['y', 'x'],
        default: 'y',
        description: 'y measures vertical rhythm (rows); x measures a row of items (columns).',
      },
      {
        name: 'scale',
        type: 'number',
        default: 1,
        description: 'Device pixels per CSS px: 2 for a 2x (retina) screenshot.',
      },
    ],
    returns: ['spacing.measure'],
    run: (_, { file, axis, scale }) => spacing(file, { axis, scale }),
  },
  {
    name: 'optical',
    summary:
      "Open a page at phone and desktop width and measure the small misses a person sees at once: content off the page's edge, buttons too close for the space inside them, icons and labels off centre, rows a little uneven, text cut off, corners rounder than their box. With --shots, also saves enlarged light and dark screenshots to judge by eye. Needs Playwright in the project; exits 1 when it finds something.",
    args: [{ name: 'url', description: 'The page, e.g. http://localhost:5173/settings.' }],
    // Saves pictures and starts a browser, so it is no read-only MCP tool.
    writes: true,
    flags: [
      {
        name: 'margin',
        type: 'number',
        description:
          'The page margin on a phone in px, e.g. 16. Without it, the edge most lines share counts.',
      },
      {
        name: 'scope',
        type: 'string',
        description: 'A selector for the part to measure, e.g. "main"; the whole page by default.',
      },
      {
        name: 'ignore',
        type: 'string',
        description: 'A selector for parts to leave out, e.g. ".map".',
      },
      {
        name: 'shots',
        type: 'string',
        description: 'A folder for the screenshots and their enlarged crops.',
      },
    ],
    returns: ['optical.report'],
    exitCode: envelope => (envelope.data.findings.length === 0 ? 0 : 1),
    run: (_, input) => optical(input),
  },
  {
    name: 'gap',
    summary:
      'When the system lacks a token, component, variant or pattern you need, draft the issue that records the gap in the design system (labelled source-gap) instead of writing a local value: its title and body, a prefilled new-issue link and a gh command. Opens nothing itself.',
    args: [
      {
        name: 'need',
        variadic: true,
        description:
          'What is missing, in words, e.g. "a token for the gap between a label and its hint".',
      },
    ],
    flags: [
      {
        name: 'kind',
        type: 'string',
        choices: gapKinds,
        default: 'other',
        description: 'What kind of thing is missing.',
      },
      {
        name: 'where',
        type: 'string',
        description: 'The screen or file that needs it.',
      },
      {
        name: 'tried',
        type: 'string',
        description: 'The local value you would otherwise have written, e.g. "gap: 6px".',
      },
    ],
    returns: ['gap.report'],
    run: (_, { need, kind, where, tried }) => gap(need, { kind, where, tried }),
  },
  {
    name: 'agents',
    summary:
      'The AGENTS.md section for a project that builds UI with Atom63: how to query the system and the rules, wrapped in markers so it can be kept in sync.',
    args: [],
    flags: [
      {
        name: 'variant',
        type: 'string',
        choices: ['cli', 'docs'],
        default: 'cli',
        description:
          'cli: point agents at atom63 and its MCP server; docs: at the published docs, for projects without the CLI.',
      },
    ],
    returns: ['agents.md'],
    run: (_, { variant }) => ({ type: 'agents.md', data: { markdown: agentsBlock({ variant }) } }),
  },
  {
    name: 'check',
    summary:
      "Check a project on Atom63 before calling work done: the project's ESLint with the Atom63 rules on scripts, the craft rules on stylesheets (undefined --a63-* tokens included), and every `atom63 <command>` in its Markdown against this manifest. One report; exits 1 when anything is an error. Reports only, never fixes.",
    args: [
      {
        name: 'paths',
        optional: true,
        variadic: true,
        description: 'Files or directories to check; the whole project when none are given.',
      },
    ],
    flags: [
      {
        name: 'changed',
        type: 'boolean',
        description: "Check git's changed and untracked files instead of paths.",
      },
      {
        name: 'staged',
        type: 'boolean',
        description: "Check git's staged files (for a pre-commit hook).",
      },
    ],
    returns: ['check.report'],
    exitCode: envelope => (envelope.data.ok ? 0 : 1),
    run: (_, { paths, changed, staged }) => check({ paths, changed, staged, commands }),
  },
  {
    name: 'manifest',
    summary: 'Every command with its arguments, flags and response types.',
    args: [],
    flags: [],
    returns: ['manifest'],
    run: () => manifest(),
  },
]

/** Error codes a caller can branch on. Append only: a shipped code keeps its meaning. */
export const errorCodes = [
  'usage.unknown_command',
  'usage.missing_argument',
  'usage.invalid_flag',
  'search.empty_query',
  'search.unknown_kind',
  'component.not_found',
  'example.none',
  'example.not_found',
  'token.empty_query',
  'token.not_found',
  'docs.not_found',
  'template.not_found',
  'api.not_found',
  'spacing.unreadable_image',
  'check.no_git',
  'check.path_not_found',
  'check.missing_dependency',
  'check.lint_failed',
  'check.path_outside_project',
  'gap.empty_need',
  'gap.unknown_kind',
  'optical.missing_dependency',
  'optical.unreachable',
  'optical.no_match',
]

/** The self-describing manifest an agent reads once to learn the interface. */
export function manifest() {
  return {
    type: 'manifest',
    data: {
      name: 'atom63',
      envelope:
        '{ type, data }; errors are { type: "error", data: { code, message, suggestions } }',
      commands: commands.map(({ name, summary, args, flags, returns }) => ({
        name,
        summary,
        args,
        flags,
        returns,
      })),
      errorCodes,
    },
  }
}
