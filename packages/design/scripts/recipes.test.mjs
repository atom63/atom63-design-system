import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

import {
  axisValues,
  contractLists,
  mediaOf,
  recipeProblems,
  renderRecipes,
  selectorOf,
} from './recipes.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')
const button = JSON.parse(
  readFileSync(path.join(root, 'packages/design/components/button/recipe.json'), 'utf8')
)
const binding = JSON.parse(
  readFileSync(
    path.join(root, 'packages/ui-react/src/components/button/button.binding.json'),
    'utf8'
  )
)

test('the Button recipe is valid and prints', () => {
  assert.deepEqual(recipeProblems(button, 'button'), [])
  for (const { css, problems } of renderRecipes()) {
    assert.deepEqual(problems, [])
    assert.match(css, /^\/\*\n \* GENERATED/)
  }
})

// A slot read as `var(--mdx-measure)` is only a custom property to a renderer without CSS, so its
// golden cells miss every field that reads it. A recipe reads its own slots as `{ ref }`. A `var` with a
// fallback stays: it reads what an element around it may set (WidgetType's floor), and has a value alone.
test('no recipe reads its own slot by the name its web binding prints', () => {
  const bindings = globSync('packages/*/src/**/*.binding.json', { cwd: root })
  assert.ok(bindings.length > 100)
  const reads = []
  for (const file of bindings) {
    const { recipe: recipeFile, slotPrefix } = JSON.parse(readFileSync(path.join(root, file)))
    const bare = new Set()
    const recipe = JSON.parse(readFileSync(path.join(root, recipeFile), 'utf8'), (_, node) => {
      if (node?.var && node.fallback === undefined) bare.add(node.var)
      return node
    })
    const slots = recipe.rules.flatMap(rule => Object.keys(rule.slots ?? {}))
    for (const slot of new Set(slots))
      if (bare.has(`${slotPrefix}${slot}`)) reads.push(`${recipe.component}: ${slotPrefix}${slot}`)
  }
  assert.deepEqual(reads, [])
})

test('a value the contract lacks is a problem', () => {
  const recipe = {
    ...button,
    rules: [{ when: { variant: 'sparkle', state: 'hovered' }, slots: { bg: { keyword: 'none' } } }],
  }
  const problems = recipeProblems(recipe, 'button')
  assert.ok(problems.some(p => p.includes('variant "sparkle"')))
  assert.ok(problems.some(p => p.includes('state "hovered"')))
})

test('a literal mix weight is a problem; a token weight is not', () => {
  const mix = weight => ({
    mix: {
      space: 'oklab',
      stops: [
        { color: { var: '--a63-status-danger' }, weight },
        { color: { keyword: 'transparent' } },
      ],
    },
  })
  const withWeight = weight => ({
    ...button,
    rules: [...button.rules, { when: { variant: 'destructive' }, slots: { bg: mix(weight) } }],
  })
  assert.ok(
    recipeProblems(withWeight({ dim: [12, '%'] }), 'button').some(p =>
      p.includes('a literal mix weight')
    )
  )
  assert.deepEqual(recipeProblems(withWeight({ var: '--a63-mix-tone-fill' }), 'button'), [])
})

test('selectors expand axes, then states and their alternatives, then except and the part', () => {
  const selector = selectorOf(
    {
      part: 'label',
      when: { variant: ['ghost', 'link'], state: 'disabled', except: { state: 'loading' } },
    },
    binding
  )
  assert.equal(
    selector,
    [
      ".a63-Button[data-variant='ghost']:disabled:where(:not([data-loading])) .a63-Button-label",
      ".a63-Button[data-variant='ghost'][data-disabled]:where(:not([data-loading])) .a63-Button-label",
      ".a63-Button[data-variant='link']:disabled:where(:not([data-loading])) .a63-Button-label",
      ".a63-Button[data-variant='link'][data-disabled]:where(:not([data-loading])) .a63-Button-label",
    ].join(',\n')
  )
})

test('a recipe varies only by the axes it declares, each a list in its contract', () => {
  const undeclared = recipeProblems(
    {
      ...button,
      rules: [{ when: { orientation: 'vertical' }, slots: { bg: { keyword: 'none' } } }],
    },
    'button'
  )
  assert.ok(undeclared.some(p => p.includes(`axis "orientation" is not one of the recipe's axes`)))
  const unlisted = recipeProblems({ ...button, axes: [...button.axes, 'orientation'] }, 'button')
  assert.ok(unlisted.some(p => p.includes('axis "orientation" has no orientations list')))
  assert.ok(unlisted.some(p => p.includes('has no defaultOrientation')))
})

test('a selector names its axes in the binding order, whatever order the rule gives them', () => {
  assert.equal(
    selectorOf({ when: { tone: 'muted', variant: 'ghost' } }, binding),
    selectorOf({ when: { variant: 'ghost', tone: 'muted' } }, binding)
  )
})

test('an attribute axis may name the value the element carries for a recipe value', () => {
  const toaster = {
    ...binding,
    root: '.a63-Toaster',
    parts: { root: '', toast: ' .a63-Toast' },
    axes: {
      tint: { part: 'toast', attribute: 'data-rich-colors', values: { status: 'true' } },
    },
    states: {},
  }
  assert.equal(
    selectorOf({ part: 'toast', when: { tint: 'status' } }, toaster),
    ".a63-Toaster .a63-Toast[data-rich-colors='true']"
  )
})

test('a state the binding marks on a part goes on that part, and only that part can test it', () => {
  const slider = {
    ...binding,
    root: '.a63-Slider',
    parts: { root: '', thumb: ' .a63-Slider-thumb' },
    axes: { tone: 'data-tone' },
    states: {
      dragging: { part: 'thumb', selectors: ['[data-dragging]'] },
      disabled: ['[data-disabled]'],
    },
  }
  assert.equal(
    selectorOf({ part: 'thumb', when: { tone: 'neutral', state: 'dragging' } }, slider),
    ".a63-Slider[data-tone='neutral'] .a63-Slider-thumb[data-dragging]"
  )
  assert.throws(
    () => selectorOf({ when: { state: 'dragging' } }, slider),
    /drawn on part "thumb"; a rule on part "root" cannot test it/
  )
})

test('an axis takes its values from a plain, a `values` or a `concat` list of the contract', () => {
  const lists = {
    sizes: ['sm', 'md'],
    solidVariants: { values: ['default', 'outline'], typed: false },
    paletteVariants: { values: ['red'], typed: false },
    variants: { concat: ['solidVariants', 'paletteVariants'] },
    tones: { concat: ['solidVariants', 'missing'] },
  }
  assert.deepEqual(axisValues(lists, 'size'), ['sm', 'md'])
  assert.deepEqual(axisValues(lists, 'variant'), ['default', 'outline', 'red'])
  assert.equal(axisValues(lists, 'tone'), undefined)
  assert.equal(axisValues(lists, 'shape'), undefined)
})

test('a part inside another part carries the conditions of that part on its segment', () => {
  const binding = {
    file: 'steps.binding.json',
    root: '.a63-Steps',
    parts: {
      root: '',
      item: ' .a63-Steps-item',
      segment: { in: 'item', selector: ' .a63-Steps-segment' },
    },
    axes: { variant: 'data-variant', stepState: { part: 'item', attribute: 'data-state' } },
    states: {},
  }
  assert.equal(
    selectorOf(
      { part: 'segment', when: { variant: 'segments', stepState: ['done', 'current'] } },
      binding
    ),
    ".a63-Steps[data-variant='segments'] .a63-Steps-item[data-state='done'] .a63-Steps-segment,\n" +
      ".a63-Steps[data-variant='segments'] .a63-Steps-item[data-state='current'] .a63-Steps-segment"
  )
  assert.throws(
    () =>
      selectorOf(
        { part: 'item', when: { stepState: 'done' } },
        { ...binding, axes: { stepState: { part: 'segment', attribute: 'data-state' } } }
      ),
    /cannot test it/
  )
})

test('an axis that is not a prop takes its default from the recipe, which must be one of its values', () => {
  const steps = JSON.parse(
    readFileSync(path.join(root, 'packages/design/components/steps/recipe.json'), 'utf8')
  )
  assert.deepEqual(recipeProblems(steps, 'steps'), [])
  const { axisDefaults: _, ...without } = steps
  assert.ok(
    recipeProblems(without, 'steps').some(p => p.includes('no defaultStepState in its contract'))
  )
  const wrong = recipeProblems({ ...steps, axisDefaults: { stepState: 'skipped' } }, 'steps')
  assert.ok(wrong.some(p => p.includes('the default of axis "stepState" is not one of its values')))
})

test('an axis can take its values from another contract list the recipe names', () => {
  const tabs = JSON.parse(
    readFileSync(path.join(root, 'packages/design/components/tabs/recipe.json'), 'utf8')
  )
  assert.deepEqual(recipeProblems(tabs, 'tabs'), [])
  assert.deepEqual(axisValues({ sizes: { values: ['sm', 'md'] } }, 'tabSize', tabs), ['sm', 'md'])
  const { axisLists: _, ...without } = tabs
  assert.ok(
    recipeProblems(without, 'tabs').some(p => p.includes('axis "tabSize" has no tabSizes list'))
  )
})

test('a state can hold only under a media query, which wraps every rule that names it', () => {
  const segmented = {
    file: 'segmented.binding.json',
    root: '.a63-Seg',
    parts: { root: '', item: ' .a63-Seg-item' },
    axes: {},
    states: {
      hover: { part: 'item', selectors: [':hover'], media: '(hover: hover)' },
      selected: { part: 'item', selectors: ['[data-checked]'] },
      disabled: ['[data-disabled]'],
    },
  }
  assert.equal(mediaOf({ part: 'item', when: { state: 'hover' } }, segmented), '(hover: hover)')
  assert.equal(mediaOf({ part: 'item', when: { state: 'selected' } }, segmented), undefined)
  assert.equal(mediaOf({ when: { state: 'disabled' } }, segmented), undefined)
  assert.equal(
    selectorOf({ part: 'item', when: { state: 'hover' } }, segmented),
    '.a63-Seg .a63-Seg-item:hover'
  )
  assert.throws(
    () => mediaOf({ part: 'item', when: { state: ['hover', 'selected'] } }, segmented),
    /different media/
  )
  const css = renderRecipes().find(r => r.output.endsWith('segmented-control.css')).css
  assert.match(
    css,
    /@media \(hover: hover\) \{\n {2}\.a63-SegmentedControl \.a63-SegmentedControl-item/
  )
})

test('a state can show on several parts, each rule taking the entry of its own part', () => {
  const dialog = {
    file: 'dialog.binding.json',
    root: '.a63-Dialog-popup',
    parts: { root: '', backdrop: { at: '.a63-Dialog-backdrop' }, title: ' .a63-Dialog-title' },
    axes: {},
    states: {
      starting: [
        { part: 'root', selectors: ['[data-starting-style]'] },
        { part: 'backdrop', selectors: ['[data-starting-style]'] },
      ],
      hover: [{ part: 'backdrop', selectors: [':hover'], media: '(hover: hover)' }],
    },
  }
  assert.equal(
    selectorOf({ when: { state: 'starting' } }, dialog),
    '.a63-Dialog-popup[data-starting-style]'
  )
  assert.equal(
    selectorOf({ part: 'backdrop', when: { state: 'starting' } }, dialog),
    '.a63-Dialog-backdrop[data-starting-style]'
  )
  assert.equal(
    selectorOf({ part: 'title', when: { state: 'starting' } }, dialog),
    '.a63-Dialog-popup[data-starting-style] .a63-Dialog-title'
  )
  assert.equal(mediaOf({ part: 'backdrop', when: { state: 'hover' } }, dialog), '(hover: hover)')
  assert.throws(
    () => selectorOf({ when: { state: 'hover' } }, dialog),
    /state "hover" is drawn on no part a rule on "root" can test/
  )
})

test('a part of its own stands alone, or inside the root when a rule tests the root', () => {
  const field = {
    file: 'field.binding.json',
    root: '.a63-Field',
    parts: {
      root: '',
      legend: { at: '.a63-FieldLegend' },
      label: { at: '.a63-FieldLabel' },
      description: ' .a63-FieldDescription',
    },
    axes: { legendVariant: { part: 'legend', attribute: 'data-variant' } },
    states: { disabled: ["[data-disabled='true']"] },
  }
  assert.equal(selectorOf({ part: 'label', when: {} }, field), '.a63-FieldLabel')
  assert.equal(
    selectorOf({ part: 'legend', when: { legendVariant: 'label' } }, field),
    ".a63-FieldLegend[data-variant='label']"
  )
  assert.equal(
    selectorOf({ part: 'label', when: { state: 'disabled' } }, field),
    ".a63-Field[data-disabled='true'] .a63-FieldLabel"
  )
  assert.equal(
    selectorOf({ part: 'description', when: {} }, field),
    '.a63-Field .a63-FieldDescription'
  )
})

test('a list a contract takes from another contract by $ref is resolved beside its own lists', () => {
  const lists = contractLists('toggle-group')
  assert.deepEqual(lists.tones, contractLists('toggle').tones)
  assert.deepEqual(axisValues(lists, 'tone'), ['neutral', 'accent', 'subtle'])
  assert.deepEqual(lists.variants, ['segmented', 'pills', 'ghost'])
})

test('a rule on a part inside another takes the state entry of the part it sits in', () => {
  const carousel = {
    file: 'carousel.binding.json',
    root: '.a63-Carousel',
    parts: {
      root: '',
      dots: { at: '.a63-Carousel-dots' },
      dot: { in: 'dots', selector: ' .a63-Carousel-dot' },
      mark: { in: 'dot', selector: '::before' },
    },
    axes: { dotTone: { part: 'dots', attribute: 'data-tone' } },
    states: { current: [{ part: 'dot', selectors: ["[aria-current='true']"] }] },
  }
  assert.equal(
    selectorOf({ part: 'mark', when: { dotTone: 'accent', state: 'current' } }, carousel),
    ".a63-Carousel-dots[data-tone='accent'] .a63-Carousel-dot[aria-current='true']::before"
  )
  assert.throws(
    () => selectorOf({ part: 'dots', when: { state: 'current' } }, carousel),
    /state "current" is drawn on no part a rule on "dots" can test/
  )
})

test('an optional axis has no default: unset is its default, and one with a default is a problem', () => {
  const avatar = JSON.parse(
    readFileSync(path.join(root, 'packages/design/components/avatar/recipe.json'), 'utf8')
  )
  assert.deepEqual(recipeProblems(avatar, 'avatar'), [])
  const required = { ...avatar, optionalAxes: ['hue'] }
  assert.ok(
    recipeProblems(required, 'avatar').some(p => p.includes('axis "ring" has no defaultRing'))
  )
  const defaulted = { ...avatar, optionalAxes: ['ring', 'hue', 'size'] }
  assert.ok(
    recipeProblems(defaulted, 'avatar').some(p => p.includes('optional axis "size" has a default'))
  )
})

test('an axis can be a class with the value at its end, on the root or a part', () => {
  const classes = {
    file: 'classes.binding.json',
    root: '.a63-Toaster',
    parts: { root: '', toast: ' .a63-Toast' },
    axes: {
      variant: { part: 'toast', class: 'a63-Toast--' },
      tone: { part: 'toast', attribute: 'data-type' },
    },
    states: {},
  }
  assert.equal(
    selectorOf({ part: 'toast', when: { variant: 'inverse', tone: 'error' } }, classes),
    ".a63-Toaster .a63-Toast.a63-Toast--inverse[data-type='error']"
  )
})

test('Toaster prints !important where Sonner paints, and its toast at rest as an inline style', () => {
  const toaster = renderRecipes().find(({ output }) => output.endsWith('toaster/toaster.css'))
  assert.deepEqual(toaster.problems, [])
  // A part the binding lists as important takes !important on every property, never on a slot.
  assert.match(
    toaster.css,
    /\[data-description\] \{\n {2}color: var\(--a63-text-secondary\) !important;/
  )
  assert.doesNotMatch(toaster.css, /--toaster-[\w-]+: [^;]*!important/)
  // The toast's properties at rest leave the stylesheet for the inline module; its slots stay.
  assert.doesNotMatch(toaster.css, /\.a63-Toast\.a63-Toast--inverse \{[^}]*padding-inline/)
  assert.match(
    toaster.css,
    /\.a63-Toast\.a63-Toast--inverse \{[^}]*--toaster-radius: min\(var\(--radius-pill\), /
  )
  assert.match(toaster.inline.output, /toaster\/toaster-style\.ts$/)
  assert.match(toaster.inline.ts, /"inverse": \{[^}]*"paddingInline": "var\(--a63-space-4\)"/)
  assert.match(
    toaster.inline.ts,
    /"default": \{[^}]*"borderWidth": "var\(--a63-overlay-border-width\)"/
  )
})

test('a root can be a list, each selector keeping its own weight', () => {
  const input = renderRecipes().find(({ output }) => output.endsWith('input/input.css'))
  assert.deepEqual(input.problems, [])
  // Each root selector stands on its own, never merged into one :is() that takes the larger weight.
  assert.match(input.css, /\n\.a63-Input:not\(\[data-unstyled\]\),\n\.a63-InputGroup \{/)
  assert.match(
    input.css,
    /\.a63-Input:not\(\[data-unstyled\]\)\[data-variant='filled'\],\n\.a63-InputGroup\[data-variant='filled'\] \{/
  )
})

test('a rule that names a container step prints inside that container query', () => {
  // Timeline widens its date column from its list's md width, not the viewport's: the list is
  // the query container, so the event's rule sits in `@container`, the steps Tailwind's `@md:`
  // used.
  const timeline = renderRecipes().find(({ output }) => output.endsWith('timeline/timeline.css'))
  assert.match(
    timeline.css,
    /@container \(min-width: 28rem\) \{\n {2}\.mdx-timeline-item \{\n {4}--mdx-timeline-date-column: 6rem;/
  )
  const unknown = {
    ...button,
    rules: [{ description: 'x', when: { container: 'huge' }, properties: { gap: 0 } }],
  }
  assert.ok(
    recipeProblems(unknown, 'button').some(p =>
      p.includes('not a step of policies/containers.json')
    )
  )
})

test('a hover holds only where a pointer can hover, unless its entry says otherwise', () => {
  const binding = {
    file: 'x',
    states: {
      hover: [':hover'],
      plate: { selectors: [':hover'], media: null },
      fine: { selectors: [':hover'], media: '(pointer: fine)' },
      paused: [':hover', ':focus-within'],
      rest: [':not(:hover)'],
    },
  }
  const under = state => mediaOf({ when: { state } }, binding)
  assert.equal(under('hover'), '(hover: hover)')
  assert.equal(under('plate'), undefined)
  assert.equal(under('fine'), '(pointer: fine)')
  assert.equal(under('paused'), undefined)
  assert.equal(under('rest'), undefined)
  assert.throws(() => under(['hover', 'paused']), /different media/)
})

/*
 * Chromium drops the hue of a colour this close to grey when it mixes in oklch, even with
 * transparent, so a tinted neutral at 50% turns pink (Aqua's Sheet footer, 2026-12-24). oklab has
 * no hue to lose. The token mixes are checked by color-mix-space.browser.test.ts in @atom63/styles.
 */
test('component colours mix in oklab', () => {
  const sources = globSync(
    ['packages/design/components/*/recipe.json', 'packages/*/src/**/*.{native.css,tsx}'],
    { cwd: root }
  ).filter(file => !/\.(stories|test)\.tsx$|^packages\/styles\//.test(file))
  assert.ok(sources.length > 100)
  const mixesInOklch = file =>
    /"space":\s*"oklch"|color-mix\(\s*in oklch/.test(
      readFileSync(path.join(root, file), 'utf8').replace(
        // A slider's track is an oklch ramp on purpose, and its thumb is a point on that ramp.
        /'--color-slider-thumb'.*/g,
        ''
      )
    )
  assert.deepEqual(sources.filter(mixesInOklch), [])
})
