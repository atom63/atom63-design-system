/**
 * Human-readable text for each envelope type. `--json` bypasses all of this;
 * the text form is for people and for agents that read terminal output.
 */

const list = values => (values.length > 0 ? values.join(', ') : '—')

function searchResults({ query, results }) {
  if (results.length === 0) return `No results for "${query}".`
  return results
    .map(
      result =>
        `${result.kind.padEnd(9)} ${result.id} — ${result.summary}\n          → ${result.next}`
    )
    .join('\n')
}

function componentDetail(data) {
  const lines = [
    data.docsMarkdown.trim(),
    '',
    '## Examples',
    '',
    `${list(data.examples)}`,
    '',
    `Read one with: atom63 example ${data.slug} <story>`,
  ]
  return lines.join('\n')
}

function exampleSource(data) {
  return [
    `// ${data.file} — ${data.story} (also: ${list(data.stories.filter(story => story !== data.story))})`,
    data.imports,
    '',
    data.code,
  ].join('\n')
}

function tokenDetail(data) {
  const lines = [`${data.cssVar}  (${data.type}, ${data.layer} layer)`]
  if (data.tier === 'public') {
    lines.push(
      `Public${data.readOnly ? ', read-only' : ''} (${data.lifecycle})${data.role ? `: the shadcn \`${data.role}\` role` : ''}`
    )
    if (data.description) lines.push(data.description)
  } else if (data.tier === 'internal') {
    lines.push(
      'Internal: an implementation detail that can change in any release. Use a public token.'
    )
  }
  lines.push('Values:')
  for (const { scope, value } of data.values) lines.push(`  ${scope}: ${value}`)
  return lines.join('\n')
}

function rulesText({ rules }) {
  return rules
    .map(
      (rule, position) =>
        `${position + 1}. ${rule.rule}\n   Why: ${rule.why}${rule.check ? `\n   Checked by: check:craft (${[rule.check].flat().join(', ')})` : ''}`
    )
    .join('\n\n')
}

function manifestText({ commands, errorCodes }) {
  const usage = command =>
    [
      `atom63 ${command.name}`,
      ...command.args.map(arg => {
        const name = arg.variadic ? `${arg.name}…` : arg.name
        return arg.optional ? `[${name}]` : `<${name}>`
      }),
      ...command.flags.map(
        flag => `[--${flag.name}${flag.type === 'boolean' ? '' : ` <${flag.type}>`}]`
      ),
    ].join(' ')
  return [
    ...commands.map(command => `${usage(command)}\n    ${command.summary}`),
    '',
    'Every command takes --json for a typed { type, data } envelope.',
    `Error codes: ${errorCodes.join(', ')}`,
  ].join('\n')
}

/**
 * One line per composition policy: held here with its finding count, or what holds it instead.
 * Only for a whole-project check, the one an agent runs before calling work done; a check of a
 * few files (an edit hook) reports its findings alone.
 */
function policyLines(policies, scope) {
  if (!policies || scope !== 'project') return []
  return [
    'Composition policies:',
    ...policies.map(policy =>
      policy.checked
        ? `  ${policy.id} (${policy.scope}): ${policy.findings === 0 ? 'within budget' : `${policy.findings} over budget`}. ${policy.budget}`
        : `  ${policy.id} (${policy.scope}): not checked here (${policy.heldBy.join(', ')} in the design system); review your render. ${policy.budget}`
    ),
    '',
  ]
}

function checkReport({ ok, scope, checked, errors, warnings, findings, policies }) {
  const lines = findings.map(
    finding =>
      `${finding.file}:${finding.line}  ${finding.severity}  ${finding.rule}  ${finding.message}`
  )
  const counted = `${checked.scripts} script(s), ${checked.stylesheets} stylesheet(s), ${checked.docs} doc(s)`
  return [
    ...lines,
    ...(lines.length > 0 ? [''] : []),
    ...policyLines(policies, scope),
    ok
      ? `atom63 check passed (${scope}): ${counted}${warnings > 0 ? `, ${warnings} warning(s)` : ''}.`
      : `atom63 check failed (${scope}): ${errors} error(s), ${warnings} warning(s) in ${counted}. Fix each one where it is reported; do not silence a rule.`,
  ].join('\n')
}

function templateList({ templates }) {
  if (templates.length === 0) return 'No templates.'
  return templates
    .map(
      entry =>
        `${entry.kind.padEnd(6)} ${entry.id} (${entry.readiness}) — ${entry.description}\n       → atom63 template ${entry.id}`
    )
    .join('\n')
}

function templateDetail(data) {
  return [
    `# ${data.title} (${data.kind}, ${data.readiness})`,
    '',
    data.description,
    '',
    `Components: ${list(data.componentsUsed)}`,
    `Blocks: ${list(data.blocksUsed)}`,
    '',
    ...[...data.files, ...data.blockFiles].flatMap(file => [
      `// ${file.path}`,
      file.source.trimEnd(),
      '',
    ]),
    'Templates are copy-only: no package ships them. Paste the files above, keeping their',
    'pages/ and blocks/ folders so the relative imports resolve, or install them with either of:',
    `  ${data.next}`,
    `  ${data.registry}`,
    `They import: ${list(data.packages)}.`,
  ].join('\n')
}

function templateCopied(data) {
  return [
    `Copied ${data.id} into ${data.directory}:`,
    ...data.written.map(file => `  wrote ${file}`),
    ...data.skipped.map(file => `  kept  ${file} (exists)`),
    '',
    ...data.next,
  ].join('\n')
}

function buildKit(data) {
  const section = (title, items, line) =>
    items.length > 0 ? [`## ${title}`, ...items.map(line), ''] : []
  return [
    `# Kit for "${data.idea}"`,
    '',
    ...(data.phone
      ? [
          '## Phone screen',
          data.phone.use,
          data.phone.files,
          '',
          '```tsx',
          ...data.phone.imports,
          '',
          data.phone.snippet,
          '```',
          `→ ${data.phone.next}`,
          '',
        ]
      : []),
    ...(data.reading
      ? [
          '## Reading page',
          data.reading.use,
          '',
          '```tsx',
          ...data.reading.imports,
          '',
          data.reading.snippet,
          '```',
          `→ ${data.reading.next}`,
          '',
        ]
      : []),
    ...(data.amount
      ? [
          '## Display amount',
          data.amount.use,
          '',
          '```tsx',
          ...data.amount.imports,
          '',
          data.amount.snippet,
          '```',
          `→ ${data.amount.next}`,
          '',
        ]
      : []),
    ...(data.density
      ? [
          '## Compact density',
          data.density.use,
          '',
          '```tsx',
          ...data.density.imports,
          '',
          data.density.snippet,
          '```',
          `→ ${data.density.next}`,
          '',
        ]
      : []),
    ...section(
      'Pages',
      data.pages,
      entry => `- ${entry.id}: ${entry.description}\n  → ${entry.next}`
    ),
    ...section(
      'Blocks',
      data.blocks,
      entry => `- ${entry.id}: ${entry.description}\n  → ${entry.next}`
    ),
    ...section(
      'Components',
      data.components,
      entry => `- ${entry.slug}: ${entry.summary}\n  → ${entry.next}`
    ),
    ...section(
      'Ground',
      data.ground ? [data.ground] : [],
      entry => `- Neutral ${entry.surface}, page ${entry.page}: ${entry.note}`
    ),
    ...section(
      'Foundation',
      data.foundation,
      entry => `- ${entry.name} (${entry.from}): ${entry.use}\n  → ${entry.next}`
    ),
    ...section('Rules', data.rules, rule => `- ${rule}`),
  ]
    .join('\n')
    .trimEnd()
}

function buildPlaybook(data) {
  return [
    ...data.steps.map((step, position) => `${position + 1}. ${step}`),
    '',
    'Foundation:',
    ...data.foundation.map(
      entry => `- ${entry.name} (${entry.from}): ${entry.use} (${entry.next})`
    ),
  ].join('\n')
}

function apiDetail({ name, web }) {
  const lines = [`# ${name}`]
  for (const entry of web) {
    lines.push(
      '',
      entry.import,
      entry.component
        ? `Component: atom63 component ${entry.component}`
        : `Docs: atom63 docs ${entry.docs}`
    )
  }
  // Entries that re-export a name share its docs section; print it once.
  const reference = web.find(entry => entry.reference)?.reference
  if (reference) lines.push('', reference)
  return lines.join('\n')
}

function apiEntry({ module, import: importLine, docs, symbols }) {
  return [
    `# ${module}`,
    '',
    importLine,
    `Docs: atom63 docs ${docs}`,
    '',
    ...symbols.map(symbol => (symbol.summary ? `${symbol.name} — ${symbol.summary}` : symbol.name)),
    '',
    'Read one with: atom63 api <name>',
  ].join('\n')
}

function spacingMeasure(data) {
  const axis = data.axis === 'y' ? 'rows (top to bottom)' : 'columns (start to end)'
  const lines = [
    `${data.file}: ${data.size.width}×${data.size.height} CSS px at ${data.scale}x, ink bands along ${axis}, background ${data.background}`,
  ]
  if (data.bands.length === 0) return [...lines, 'No ink found.'].join('\n')
  lines.push(`Edge to first ink ${data.edges.before}px; last ink to edge ${data.edges.after}px.`)
  data.bands.forEach((band, index) => {
    lines.push(`  ${String(band.band).padStart(2)}  ink ${band.start}–${band.end} (${band.size}px)`)
    const gap = data.gaps[index]
    if (gap) {
      const mark = gap.onLadder ? `≈ ${gap.step}` : `off the ladder: nearest ${gap.step}`
      lines.push(`        gap ${gap.gap}px  ${mark}`)
    }
  })
  lines.push(
    data.offLadder === 0
      ? `Every gap lands on the ladder (${data.ladder.join(', ')}) within ${data.tolerance}px.`
      : `${data.offLadder} gap(s) off the ladder. Move the box by whole 4px steps until the ink lands on a step.`
  )
  return lines.join('\n')
}

function opticalReport({ url, views, findings, margin, rules, shots }) {
  const lines = [`${url}, at ${views.join(' and ')}`]
  for (const [rule, meaning] of Object.entries(rules)) {
    const found = findings.filter(finding => finding.rule === rule)
    if (found.length === 0) continue
    lines.push('', `${rule}: ${meaning}`)
    for (const { view, where, detail, box } of found)
      lines.push(`  ${view}  ${where} ${detail} (at ${box.x}, ${box.y})`)
  }
  if (findings.length === 0) lines.push('', 'No near misses measured.')
  if (margin === undefined)
    lines.push(
      '',
      'No --margin given, so a part counts as off the edge only where three others share one. Pass the page margin to hold every part to it.'
    )
  lines.push(
    '',
    shots.length > 0
      ? `Measuring sees only some of it. Now look at the ${shots.length} pictures, light and dark, or have someone who did not build it look: ${shots[0]} …`
      : 'Measuring sees only some of it. Look at enlarged crops too: add --shots <folder>.'
  )
  return lines.join('\n')
}

function gapReport({ title, body, url, command }) {
  return [
    `Record this gap instead of writing a local value. Open the issue with the link, or run the gh command.`,
    '',
    title,
    '',
    body,
    '',
    `Link: ${url}`,
    '',
    `gh: ${command}`,
  ].join('\n')
}

const renderers = {
  'api.detail': apiDetail,
  'api.entry': apiEntry,
  'search.results': searchResults,
  'token.results': searchResults,
  'component.detail': componentDetail,
  'example.source': exampleSource,
  'token.detail': tokenDetail,
  'docs.page': data => data.markdown.trim(),
  'template.list': templateList,
  'template.detail': templateDetail,
  'template.copied': templateCopied,
  'build.kit': buildKit,
  'build.playbook': buildPlaybook,
  'agents.md': data => data.markdown,
  'spacing.measure': spacingMeasure,
  'gap.report': gapReport,
  'optical.report': opticalReport,
  rules: rulesText,
  manifest: manifestText,
  'check.report': checkReport,
  error: ({ code, message, suggestions }) =>
    [
      `${message} (${code})`,
      ...(suggestions.length > 0 ? [`Did you mean: ${suggestions.join(', ')}?`] : []),
    ].join('\n'),
}

export function formatEnvelope({ type, data }) {
  const render = renderers[type]
  if (!render) throw new Error(`No text renderer for ${type}`)
  return render(data)
}
