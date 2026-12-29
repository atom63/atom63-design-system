import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  compareToBaseline,
  countViolations,
  declaredTokens,
  nearestPublicToken,
  roleTokens,
  scanCss,
  scanSource,
  tokenTiers,
} from './craft.mjs'

const rules = found => found.map(({ rule, match, line }) => `${line} ${rule} ${match}`)

describe('scanCss', () => {
  it('flags literal colors but passes tokens, transparent and the #0000 idiom', () => {
    const css = `
      .a { color: #fff; }
      .b { --shadow: 0 0 #0000; background: transparent; }
      .c { border-color: rgb(0 0 0 / 10%); color: var(--a63-text-primary); }
      .d { color: oklch(0.5 0.1 200); fill: oklch(from var(--x) l c h); }
    `
    assert.deepEqual(rules(scanCss(css)), [
      '2 raw-color color: #fff',
      '4 raw-color border-color: rgb(',
      '5 raw-color color: oklch(',
    ])
  })

  it("keeps an outside brand's colours in its .svg file: flagged in a class or a stylesheet", () => {
    assert.deepEqual(rules(scanSource('<img alt="" src="/brands/instagram-ring.svg" />')), [])
    assert.deepEqual(rules(scanSource('<span className="from-[#ffa367] to-[#5e0aca]" />')), [
      '1 raw-color from-[#ffa367]',
      '1 raw-color to-[#5e0aca]',
    ])
    assert.deepEqual(rules(scanCss('.ring { --instagram-pink: #e6438d; }')), [
      '1 raw-color --instagram-pink: #e6438d',
    ])
  })

  it('flags selectors that branch on light or dark mode', () => {
    const css = `
      :is(.dark, [data-a63-mode='dark']) .a { color: var(--x); }
      .light .b { color: var(--x); }
      .darkened, .a-dark, [data-a63-theme='aqua'] .c { color: var(--x); }
    `
    assert.deepEqual(rules(scanCss(css)), [
      "2 mode-branch :is(.dark, [data-a63-mode='dark']) .a",
      '3 mode-branch .light .b',
    ])
  })

  it('flags CSS named colors as whole words, also inside color-mix()', () => {
    const css = `
      .a { color: white; background: color-mix(in oklch, Black 10%, transparent); }
      .b { color: var(--a63-text-white); fill: currentColor; }
      [data-a63-theme='aqua'] .c { color: var(--a63-text-primary); }
    `
    assert.deepEqual(rules(scanCss(css)), [
      '2 raw-color color: white',
      '2 raw-color background: Black',
    ])
  })

  it('flags physical spacing, side borders, corner radii, text alignment and insets', () => {
    const css = `.a {
  margin-left: 1px;
  padding-inline-start: 1px;
  border-right-color: red;
  border-top-left-radius: 2px;
  text-align: right;
  text-align: start;
  left: 0;
  inset-inline-end: 0;
  top: 0;
}`
    assert.deepEqual(
      rules(scanCss(css)).filter(line => line.includes('physical')),
      [
        '2 physical-properties margin-left',
        '4 physical-properties border-right-color',
        '5 physical-properties border-top-left-radius',
        '6 physical-properties text-align: right',
        '8 physical-properties left',
      ]
    )
  })

  it('flags :focus rules that draw a ring, but not resets, :focus-visible or :focus-within', () => {
    const css = `
      .a:focus { outline: 2px solid var(--a63-focus-ring); }
      .b:focus, .b:focus-visible { outline: none; }
      .c:focus-visible, .d:focus-within { outline: 2px solid var(--a63-focus-ring); }
      /* .e:focus in a comment */
    `
    assert.deepEqual(rules(scanCss(css)), ['2 focus-visible .a:focus'])
  })

  it('flags a box-shadow that draws a focus ring, but not elevation shadows', () => {
    const css = `
      .a:focus-visible { box-shadow: var(--a-shadow), 0 0 0 2px var(--a63-focus-ring); }
      .b[data-active] { box-shadow: 0 0 0 var(--a63-control-focus-ring-width) var(--a63-action-primary); }
      .c:focus-within { box-shadow: 0 0 0 2px var(--sidebar-ring); }
      .d { box-shadow: var(--a63-overlay-inner-shadow, none), var(--a63-overlay-shadow); }
      .e:focus-visible { outline: 2px solid var(--a63-focus-ring); box-shadow: var(--a63-control-shadow); }
      .f { box-shadow: 0 0 0 1px var(--a63-border-ring-subtle); --button-focus-ring: var(--a63-focus-ring); }
      .g { box-shadow: var(--tw-ring-shadow), var(--tw-shadow); }
      .h { box-shadow: 0 0 0 2px var(--a63-avatar-group-ring, var(--a63-surface-page)); }
    `
    assert.deepEqual(rules(scanCss(css)), [
      '2 focus-ring-outline box-shadow: var(--a63-focus-ring)',
      '3 focus-ring-outline box-shadow: var(--a63-control-focus-ring-width)',
      '4 focus-ring-outline box-shadow: var(--sidebar-ring)',
    ])
  })

  it('passes physical properties in rules scoped to a physical side', () => {
    const css = `
      .sheet[data-side='left'] { padding-left: 1px; }
      .sheet[data-side="right"] .inner { border-left: 1px solid; }
      .other { padding-left: 1px }
    `
    assert.deepEqual(rules(scanCss(css)), ['4 physical-properties padding-left'])
  })

  it('honours craft-allow comments on the same line or the line above', () => {
    const css = `.a {
  /* craft-allow: physical-properties — rotated arrow, not a direction */
  border-top-left-radius: var(--radius-xs);
  margin-left: 1px; /* craft-allow: physical-properties */
  margin-right: 1px;
}`
    assert.deepEqual(rules(scanCss(css)), ['5 physical-properties margin-right'])
  })

  it('passes colors in masks, which only carry alpha', () => {
    const css = `.a { mask-image: linear-gradient(#000, #0000); -webkit-mask: linear-gradient(#000, transparent); }`
    assert.deepEqual(scanCss(css), [])
  })
})

describe('scanSource', () => {
  it('flags Tailwind dark: variants', () => {
    const source = `const a = cn('bg-background dark:bg-muted', 'md:dark:hover:text-foreground')
const themes = { dark: 'github-dark', light: 'github-light' }`
    assert.deepEqual(
      rules(scanSource(source)).filter(line => line.includes('mode-branch')),
      ['1 mode-branch dark:bg-muted', '1 mode-branch md:dark:hover:text-foreground']
    )
  })

  it('flags palette and arbitrary color utilities, with or without variants', () => {
    const source = `const a = cn('bg-black/70 text-foreground', "hover:text-red-500", \`border-[#ccc]\`)
// bg-white in a comment
const b = 'bg-[var(--a63-surface-page)] text-[color-mix(in_oklab,var(--x),transparent)]'`
    assert.deepEqual(rules(scanSource(source)), [
      '1 raw-color bg-black/70',
      '1 raw-color hover:text-red-500',
      '1 raw-color border-[#ccc]',
    ])
  })

  it('honours craft-allow comments in source', () => {
    const source = `{/* craft-allow: physical-properties — optical nudge on a glyph that never mirrors */}
<Play className="ml-1" />
<Pause className="mr-1" />`
    assert.deepEqual(rules(scanSource(source)), ['3 physical-properties mr-1'])
  })

  it('flags physical utilities and focus variants', () => {
    const source = `<div className="ms-2 ml-2 -mr-1 md:pl-4 text-left text-start border-l rounded-tr-md left-0 focus-visible:outline-2 focus:outline-2 group-focus:opacity-100 focus:outline-none pl-[env(safe-area-inset-left)]" />
<p>right-to-left text</p>`
    assert.deepEqual(rules(scanSource(source)), [
      '1 physical-properties ml-2',
      '1 physical-properties -mr-1',
      '1 physical-properties md:pl-4',
      '1 physical-properties text-left',
      '1 physical-properties border-l',
      '1 physical-properties rounded-tr-md',
      '1 focus-visible focus:outline-2',
      '1 focus-visible group-focus:opacity-100',
    ])
  })
})

describe('grid-columns', () => {
  it('flags a base grid with no base column template', () => {
    const source = `<div className="grid gap-4" />
<div className="grid gap-4 md:grid-cols-2" />
<div className="grid grid-cols-1 gap-4 md:grid-cols-2" />
<div className="inline-grid grid-cols-[auto_1fr] gap-2" />
<div className="md:grid md:grid-cols-2 flex" />
<div className="grid grid-flow-col gap-2" />
<Gallery layout="grid" />
const label = 'Layout grid'
const c = cn('grid min-w-0 gap-2', wide && 'grid-cols-2')`
    assert.deepEqual(rules(scanSource(source)), [
      '1 grid-columns grid',
      '2 grid-columns grid',
      '9 grid-columns grid',
    ])
  })

  it('flags display: grid in a CSS block that names no columns', () => {
    const css = `
      .a { display: grid; gap: 1rem; }
      .b { display: grid; grid-template-columns: minmax(0, 1fr); }
      .c { display: inline-grid; grid-template: auto / 1fr 1fr }
      .d { display: flex; }
      @media (width >= 40rem) { .e { display: grid } }
      .f { display: grid; grid: auto-flow / minmax(0, 1fr); }`
    assert.deepEqual(rules(scanCss(css)), [
      '2 grid-columns display: grid',
      '6 grid-columns display: grid',
    ])
  })
})

describe('native-scroll', () => {
  it('flags a box that scrolls with the scrollbar of the browser', () => {
    const source = `<div className="h-64 overflow-auto" />
<div className="md:overflow-y-auto" />
<div className="flex [scrollbar-width:none] overflow-x-auto" />
<div className="scrollbar-reveal overflow-y-scroll" />
<div className="overflow-hidden overflow-x-clip" />
const c = cn('scrollbar-none', open && 'overflow-x-scroll')
const style = \`p-2 \${open ? 'overflow-auto' : ''}\``
    assert.deepEqual(rules(scanSource(source)), [
      '1 native-scroll overflow-auto',
      '2 native-scroll md:overflow-y-auto',
      '6 native-scroll overflow-x-scroll',
      '7 native-scroll overflow-auto',
    ])
  })

  it('flags overflow: auto in a CSS block that does not hide the bar', () => {
    const css = `
      .a { overflow: auto; }
      .b { overflow-x: auto; scrollbar-width: none; }
      .c { scrollbar-width: none; overflow: auto hidden }
      .d { overflow: hidden; }
      .e { overflow-y: scroll !important }`
    assert.deepEqual(rules(scanCss(css)), [
      '2 native-scroll overflow: auto',
      '6 native-scroll overflow-y: scroll',
    ])
  })

  it('reads an apostrophe in JSX text as text, not as the start of a class list', () => {
    const missed = `<p>Don't</p>
<div className="overflow-y-auto" />
<div className="scrollbar-none overflow-x-auto" />
<b className={cn('x')} />
<p>'Tis</p>
<div className="overflow-auto" /><i className={cn('scrollbar-none')} />`
    assert.deepEqual(rules(scanSource(missed)), [
      '2 native-scroll overflow-y-auto',
      '6 native-scroll overflow-auto',
    ])
    const handled = `<p>Don't</p>
<b className={cn('flex', 'scrollbar-none overflow-x-auto')} />`
    assert.deepEqual(rules(scanSource(handled)), [])
  })

  it('flags arbitrary overflow utilities and @apply', () => {
    assert.deepEqual(rules(scanSource(`const a = 'p-2 md:[overflow:auto] [overflow:hidden]'`)), [
      '1 native-scroll md:[overflow:auto]',
    ])
    const css = `.a { @apply p-2 md:overflow-auto; }
.b { @apply scrollbar-none overflow-auto; }`
    assert.deepEqual(rules(scanCss(css)), ['1 native-scroll md:overflow-auto'])
  })

  it('reads a nested condition as the same box, and a nested selector as another', () => {
    const css = `.a { scrollbar-width: none; @media (width > 1px) { overflow: auto; } }
.b { scrollbar-width: none; .c { overflow: auto; } }
@media (width > 1px) { .d { overflow: auto; } }`
    assert.deepEqual(rules(scanCss(css)), [
      '2 native-scroll overflow: auto',
      '3 native-scroll overflow: auto',
    ])
  })
})

describe('scanSource focus rings', () => {
  it('flags ring utilities under a focus variant, but not plain rings or outlines', () => {
    const source = `const a = 'focus-visible:ring-2 focus-visible:ring-[var(--a63-focus-ring)] group-focus-within:ring-inset'
const b = 'ring-1 ring-[var(--a63-border-subtle)] focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-(--a63-focus-ring)'`
    assert.deepEqual(rules(scanSource(source)), [
      '1 focus-ring-outline focus-visible:ring-2',
      '1 focus-ring-outline focus-visible:ring-[var(--a63-focus-ring)]',
      '1 focus-ring-outline group-focus-within:ring-inset',
    ])
  })
})

describe('internal-primitive', () => {
  const entries = [
    { cssVar: '--color-red-500', tier: 'internal' },
    { cssVar: '--z-layer-modal', tier: 'internal' },
    { cssVar: '--radius-multiplier', tier: 'public' },
    { cssVar: '--a63-control-radius', tier: 'internal' },
  ]
  const tiers = tokenTiers(entries, {})
  const primitive = found => rules(found).filter(line => line.includes('internal-primitive'))

  it('flags reads and writes of internal primitives in CSS, and leaves --a63-* to internal-token', () => {
    const css = `.a { color: var(--color-red-500); z-index: var(--z-layer-modal, 50); }
.b { --color-red-500: red; --radius-multiplier: 1.2; --own-hook: 1; width: var(--a63-control-radius); }`
    assert.deepEqual(primitive(scanCss(css, { tiers })), [
      '1 internal-primitive --color-red-500',
      '1 internal-primitive --z-layer-modal',
      '2 internal-primitive --color-red-500:',
    ])
  })

  it('flags arbitrary utilities and numbered status-ramp utilities, not status roles', () => {
    const tsx = `<div className="bg-(--color-red-500) bg-danger-500 hover:text-success-700/50 bg-danger text-info-text" />`
    assert.deepEqual(primitive(scanSource(tsx, { tiers })), [
      '1 internal-primitive --color-red-500',
      '1 internal-primitive bg-danger-500',
      '1 internal-primitive hover:text-success-700/50',
    ])
  })

  it('runs only when given the tiers', () => {
    assert.deepEqual(primitive(scanSource('<div className="bg-danger-500" />')), [])
  })
})

describe('raw-z-index, raw-motion, raw-shadow, raw-radius', () => {
  const only = (found, prefix) => rules(found).filter(line => line.includes(prefix))

  it('flags literal values in CSS and passes tokens', () => {
    const css = `.a {
  z-index: 959;
  transition: opacity 200ms ease-out, transform var(--a63-motion-duration-fast) var(--a63-motion-ease-standard);
  box-shadow: 0 8px 24px color-mix(in oklch, var(--a63-shadow-color) 20%, transparent);
  border-radius: 999px;
}
.b {
  z-index: 2;
  transition: opacity var(--a63-motion-duration-normal) var(--a63-motion-ease-standard);
  box-shadow: inset 0 0 0 1px var(--a63-border-subtle), var(--a63-elevation-2);
  border-radius: calc(var(--radius-md) - 2px);
  animation: spin 1s linear infinite;
  transition-duration: 0ms;
}`
    assert.deepEqual(only(scanCss(css), 'raw-'), [
      '2 raw-z-index z-index: 959',
      '3 raw-motion transition: 200ms',
      '4 raw-shadow box-shadow: 0 8px 24px color-mix(in oklch, var(--a63-shadow-color) 20%, transparent)',
      '5 raw-radius border-radius: 999px',
    ])
  })

  it('flags Tailwind scale and arbitrary utilities and passes the public ones', () => {
    const tsx = `<div className="z-50 z-10 -z-[20] duration-300 ease-out ease-fast shadow-lg shadow-[0_1px_0_white] shadow-[0_8px_24px_black]" />
<div className="z-(--a63-layer-modal) duration-normal ease-standard ease-linear duration-0 duration-[var(--a63-motion-duration-fast)] shadow-(--a63-elevation-3) shadow-none" />`
    assert.deepEqual(only(scanSource(tsx), 'raw-'), [
      '1 raw-z-index z-50',
      '1 raw-z-index -z-[20]',
      '1 raw-motion duration-300',
      '1 raw-motion ease-out',
      '1 raw-motion ease-fast',
      '1 raw-shadow shadow-lg',
      '1 raw-shadow shadow-[0_8px_24px_black]',
    ])
  })

  it('skips strings that name something rather than style it', () => {
    const ts = `export const EASE_IN_OUT = { id: 'ease-in-out', css: 'cubic-bezier(0.37, 0, 0.63, 1)' }
const ink = tokens['text-primary'] ?? snapshot?.['duration-300']
const field = <input id="ease-out" name="shadow-lg" key={'z-50'} />
const pick = (curve: string) => curve === 'ease-out'`
    // The comparison on line 4 is a value too, but nothing marks it as one: a
    // lone string stays a candidate class list, so it is still flagged.
    assert.deepEqual(only(scanSource(ts), 'raw-'), ['4 raw-motion ease-out'])
  })

  it('still flags those words in class strings, arrays and cva maps', () => {
    const tsx = `<div className="ease-out" />
const list = ['duration-300', 'z-50']
const button = cva('', { variants: { id: { a: 'shadow-lg' } } })
<div data-id="x" className={cn(open && 'ease-in-out')} />`
    assert.deepEqual(only(scanSource(tsx), 'raw-'), [
      '1 raw-motion ease-out',
      '2 raw-motion duration-300',
      '2 raw-z-index z-50',
      '3 raw-shadow shadow-lg',
      '4 raw-motion ease-in-out',
    ])
  })

  it('reads a token-role key into a map as a name', () => {
    const ts = `const text = t['text-primary']
const bg = <div className="bg-text-primary" />`
    assert.deepEqual(
      rules(scanSource(ts, { roles: { 'text-primary': '--a63-text-primary' } })).filter(line =>
        line.includes('token-role')
      ),
      ['2 token-role bg-text-primary']
    )
  })
})

describe('raw-length, raw-mix-weight', () => {
  const only = (found, prefix) => rules(found).filter(line => line.includes(prefix))

  it('flags spacing lengths and color-mix weights in CSS only when literals are on', () => {
    const css = `.a {
  padding: 0.5rem var(--a63-spacing-item);
  margin-block-start: -1px;
  gap: calc(var(--a63-spacing-item) + 2px);
  inline-size: 20rem;
  border-width: 1px;
  background: color-mix(in oklch, var(--a63-surface-raised) 12%, transparent);
}
.b {
  padding: 0 var(--a63-spacing-inset);
  gap: var(--a63-spacing-group);
  background: color-mix(in oklch, var(--a63-surface-raised) var(--a63-mix-hover), transparent);
  --local-mix: color-mix(in oklch, var(--a63-text-primary) 40%, transparent);
}`
    assert.deepEqual(only(scanCss(css), 'raw-length'), [])
    assert.deepEqual(only(scanCss(css, { literals: true }), 'raw-'), [
      '2 raw-length padding: 0.5rem',
      '3 raw-length margin-block-start: -1px',
      '4 raw-length gap: 2px',
      '7 raw-mix-weight background: color-mix 12%',
      '13 raw-mix-weight --local-mix: color-mix 40%',
    ])
  })

  it('flags arbitrary spacing and color-mix utilities only when literals are on', () => {
    const tsx = `<div className="p-[6px] -mt-[0.25rem] gap-x-[var(--a63-spacing-item)] p-2 w-[20rem] bg-[color-mix(in_oklch,var(--a63-text-primary)_10%,transparent)]" />`
    assert.deepEqual(only(scanSource(tsx), 'raw-'), [])
    assert.deepEqual(only(scanSource(tsx, { literals: true }), 'raw-'), [
      '1 raw-length p-[6px]',
      '1 raw-length -mt-[0.25rem]',
      '1 raw-mix-weight bg-[color-mix(in_oklch,var(--a63-text-primary)_10%,transparent)]',
    ])
  })
})

describe('internal-token', () => {
  const entries = [
    { cssVar: '--a63-surface-panel', tier: 'public', value: 'var(--surface-light-2)' },
    { cssVar: '--a63-brand-500', tier: 'public', value: 'oklch(0.6 0.2 260)' },
    { cssVar: '--a63-control-radius', tier: 'internal', value: 'var(--a63-radius-md)' },
    {
      cssVar: '--a63-radius-md',
      tier: 'internal',
      value: 'calc(var(--a63-radius-base) * var(--radius-multiplier))',
    },
    { cssVar: '--radius-multiplier', tier: 'public', value: '1' },
    { cssVar: '--a63-card-background', tier: 'internal', value: 'var(--a63-surface-panel)' },
    /* --a63-elevation-3 is nothing but the internal shadow, so it stands in for it. */
    { cssVar: '--a63-overlay-shadow', tier: 'internal', value: '0 8px 24px black' },
    {
      cssVar: '--a63-overlay-shadow',
      tier: 'internal',
      value: 'inset 0 1px 0 white',
      layer: 'theme',
    },
    { cssVar: '--a63-elevation-3', tier: 'public', value: 'var(--a63-overlay-shadow)' },
    /* A theme that sets the alias to something else breaks the chain. */
    { cssVar: '--a63-toggle-background', tier: 'internal', value: 'var(--a63-surface-panel)' },
    {
      cssVar: '--a63-toggle-background',
      tier: 'internal',
      value: 'var(--a63-brand-500)',
      layer: 'theme',
    },
    /* A token that mixes a public one in is not that token. */
    {
      cssVar: '--a63-text-tertiary',
      tier: 'internal',
      value: 'color-mix(in oklch, var(--a63-brand-500) 90%, black)',
    },
  ]
  const publicTier = { '--a63-brand-500': { readOnly: true } }
  const tiers = tokenTiers(entries, publicTier)
  const internal = found => rules(found).filter(line => line.includes('internal-token'))

  it('flags reads and writes of internal tokens in CSS, fallback or not', () => {
    const css = `.a { border-radius: var(--a63-control-radius, 4px); }
.b { --a63-card-background: red; color: var(--a63-surface-panel); }`
    assert.deepEqual(internal(scanCss(css, { tiers })), [
      '1 internal-token --a63-control-radius',
      '2 internal-token --a63-card-background:',
    ])
  })

  it('flags a write of a read-only public token but not a read', () => {
    const css = `.a { --a63-brand-500: blue; color: var(--a63-brand-500); }`
    assert.deepEqual(internal(scanCss(css, { tiers })), ['1 internal-token --a63-brand-500:'])
  })

  it('flags utilities and style objects in TS/TSX, and passes names the manifest does not list', () => {
    const tsx = `<div className="rounded-(--a63-control-radius) bg-(--a63-surface-panel)" style={{ '--a63-card-background': 'x', '--a63-own-hook': 1 }} />`
    assert.deepEqual(internal(scanSource(tsx, { tiers })), [
      '1 internal-token --a63-control-radius',
      '1 internal-token --a63-card-background:',
    ])
  })

  it('runs only when given the tiers', () => {
    assert.deepEqual(internal(scanCss('.a { color: var(--a63-control-radius); }')), [])
  })

  it('suggests only a public token with the same value', () => {
    const nearest = (name, options) => nearestPublicToken(name, entries, publicTier, options)
    assert.equal(nearest('--a63-card-background:'), '--a63-surface-panel')
    assert.equal(nearest('--a63-overlay-shadow'), '--a63-elevation-3')
    assert.equal(nearest('--a63-control-radius'), null)
    assert.equal(nearest('--a63-toggle-background'), null)
    assert.equal(nearest('--a63-text-tertiary'), null)
    assert.equal(nearest('--a63-surface-panel-x'), null)
  })

  it('never points a write at a read-only token', () => {
    const readOnly = { ...publicTier, '--a63-elevation-3': { readOnly: true } }
    assert.equal(nearestPublicToken('--a63-overlay-shadow', entries, readOnly), '--a63-elevation-3')
    assert.equal(
      nearestPublicToken('--a63-overlay-shadow', entries, readOnly, { forWrite: true }),
      null
    )
  })
})

describe('unknown-token', () => {
  const knownTokens = ['--a63-surface-page', '--a63-text-primary', '--a63-focus-ring']
  const unknown = found => rules(found).filter(line => line.includes('unknown-token'))

  it('flags CSS reads of names that are neither known nor declared', () => {
    const css = `
      .a { color: var(--a63-text-primary); background: var(--a63-foreground); }
      .b { --a63-local-gap: 4px; gap: var(--a63-local-gap); }
      .c { border-color: var(--a63-hook-color, var(--a63-surface-page)); }
      /* var(--a63-in-a-comment) */
    `
    assert.deepEqual(unknown(scanCss(css, { knownTokens })), ['2 unknown-token --a63-foreground'])
  })

  it('flags style strings and Tailwind shorthand in TS/TSX', () => {
    const source = `const a = 'bg-(--a63-surface-page) text-(--a63-backgroud)'
const b = { background: 'var(--a63-foreground)', '--a63-hero-glass': 'x', color: 'var(--a63-hero-glass)' }
const c = 'border-[color:var(--a63-line,var(--a63-focus-ring))]'`
    assert.deepEqual(unknown(scanSource(source, { knownTokens })), [
      '1 unknown-token --a63-backgroud',
      '2 unknown-token --a63-foreground',
    ])
  })

  it('treats a whole-string name as one a script sets at runtime', () => {
    const source = `const VARS = { lineColor: '--a63-grid-line-color' }
const d = 'border-[color:var(--a63-grid-line-color)]'`
    assert.deepEqual(unknown(scanSource(source, { knownTokens })), [])
    assert.deepEqual(declaredTokens(source), ['--a63-grid-line-color'])
  })

  it('stays off without known names, and honours craft-allow', () => {
    assert.deepEqual(unknown(scanCss('.a { color: var(--a63-foreground); }')), [])
    const css = '.a { color: var(--a63-foreground); } /* craft-allow: unknown-token */'
    assert.deepEqual(unknown(scanCss(css, { knownTokens })), [])
  })
})

describe('baseline', () => {
  const violations = [
    { file: 'a.css', rule: 'raw-color', match: 'color: #fff' },
    { file: 'a.css', rule: 'raw-color', match: 'color: #fff' },
    { file: 'b.tsx', rule: 'focus-visible', match: 'focus:ring' },
  ]

  it('counts violations per rule, file and match', () => {
    assert.deepEqual(countViolations(violations), {
      'focus-visible | b.tsx | focus:ring': 1,
      'raw-color | a.css | color: #fff': 2,
    })
  })

  it('reports new violations and stale baseline entries', () => {
    const current = countViolations(violations)
    const baseline = {
      'raw-color | a.css | color: #fff': 1,
      'physical-properties | c.css | margin-left': 1,
    }
    assert.deepEqual(compareToBaseline(current, baseline), {
      added: [
        { key: 'focus-visible | b.tsx | focus:ring', count: 1 },
        { key: 'raw-color | a.css | color: #fff', count: 1 },
      ],
      resolved: [{ key: 'physical-properties | c.css | margin-left', count: 1 }],
    })
  })
})

describe('token-role', () => {
  const role = found => rules(found).filter(line => line.includes('token-role'))
  const roles = roleTokens({
    groups: [
      { roles: { primary: '--a63-action-primary', muted: '--a63-surface-muted' } },
      {
        roles: {
          foreground: '--a63-text-primary',
          'muted-foreground': '--a63-text-secondary',
          success: '--a63-status-success',
        },
      },
    ],
  })

  it('flags a fill read as the text color and a text token read as a background, in CSS', () => {
    const css = `
      .a { color: var(--a63-action-primary); }
      .b { background-color: var(--a63-text-primary); }
      .c { color: var(--a63-text-accent); background: var(--a63-surface-panel); }
      .d { color: var(--a63-action-primary-foreground); }
      .e { color: color-mix(in oklch, var(--a63-action-primary) 80%, var(--a63-text-primary)); }
    `
    assert.deepEqual(role(scanCss(css)), [
      '2 token-role color: var(--a63-action-primary)',
      '3 token-role background-color: var(--a63-text-primary)',
    ])
  })

  it('flags role utilities that map to the wrong kind of token, with variants and opacity', () => {
    const source = `const a = 'text-primary hover:text-muted/80 bg-foreground'
const b = 'text-foreground bg-primary text-success bg-muted text-muted-foreground'
const c = 'text-(--a63-surface-page) text-[var(--a63-action-danger)] text-(--a63-text-danger)'`
    assert.deepEqual(role(scanSource(source, { roles })), [
      '1 token-role text-primary',
      '1 token-role hover:text-muted/80',
      '1 token-role bg-foreground',
      '3 token-role text-(--a63-surface-page)',
      '3 token-role text-[var(--a63-action-danger)]',
    ])
  })

  it('flags the danger action fill read as text, border or outline color, mixed or not', () => {
    const css = `.a { color: color-mix(in oklab, var(--a63-action-danger) 70%, var(--a63-text-primary)); }
.b { border-color: color-mix(in oklab, var(--a63-action-danger) 40%, transparent); }
.c { border-block-end: 1px solid var(--a63-action-danger-hover); outline: 2px solid var(--a63-action-danger); }
.d { background-color: var(--a63-action-danger); --button-border-color: var(--a63-action-danger); }
.e { border-color: var(--a63-border-danger); color: var(--a63-text-danger); }`
    assert.deepEqual(role(scanCss(css)), [
      '1 token-role color: var(--a63-action-danger)',
      '2 token-role border-color: var(--a63-action-danger)',
      '3 token-role border-block-end: var(--a63-action-danger-hover)',
      '3 token-role outline: var(--a63-action-danger)',
    ])
  })

  it('flags border, outline and decoration utilities that map to the danger action fill', () => {
    const dangerRoles = { ...roles, destructive: '--a63-action-danger' }
    const source = `const a = 'border-destructive border-s-destructive/40 outline-(--a63-action-danger) bg-destructive border-primary border-2'`
    assert.deepEqual(role(scanSource(source, { roles: dangerRoles })), [
      '1 token-role border-destructive',
      '1 token-role border-s-destructive/40',
      '1 token-role outline-(--a63-action-danger)',
    ])
  })

  it('honours craft-allow', () => {
    const css = `.a { color: var(--a63-surface-page); /* craft-allow: token-role inverse label on the ink fill */ }`
    assert.deepEqual(role(scanCss(css)), [])
  })
})
