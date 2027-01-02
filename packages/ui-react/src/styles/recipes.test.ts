import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { buttonContract } from '@atom63/ui-foundation'
import { describe, expect, it } from 'vitest'

/*
 * Cascade guard. DS component recipes MUST be imported into @layer components so
 * that consumer `className` utilities (Tailwind's @layer utilities) override the
 * recipe base — matching tailwind-merge semantics. An UNLAYERED recipe beats every
 * utility (unlayered > any layer), which silently clobbers overrides like
 * `<FrameHeader className="flex-row">` or `<Card className="bg-transparent">`.
 * See the @layer components fix in recipes.css.
 */

const stylesDir = dirname(fileURLToPath(import.meta.url))
const componentsDir = join(stylesDir, '..', 'components')
const styleSystemDir = join(stylesDir, '..', '..', '..', 'styles', 'src')
const repoDir = join(stylesDir, '..', '..', '..', '..')
const recipesCss = readFileSync(join(stylesDir, 'recipes.css'), 'utf8')
const resetCss = readFileSync(join(stylesDir, 'reset.css'), 'utf8')
// A contract or theme is its generated CSS plus the hand-written `.native.css`
// file that holds its values with no DTCG type (packages/styles).
const readWithNative = (path: string): string => {
  const native = path.replace(/\.css$/, '.native.css')
  return readFileSync(path, 'utf8') + (existsSync(native) ? readFileSync(native, 'utf8') : '')
}
const controlContractCss = readWithNative(join(styleSystemDir, 'contracts', 'control.css'))
const environmentContractCss = readWithNative(join(styleSystemDir, 'contracts', 'environment.css'))
const reverseCompatCss = readFileSync(join(styleSystemDir, 'compat', 'a63-from-shadcn.css'), 'utf8')
const readRecipe = (name: string): string =>
  readFileSync(join(componentsDir, name, `${name}.css`), 'utf8')

const componentImportLines = recipesCss
  .split('\n')
  .map(line => line.trim())
  .filter(line => line.startsWith('@import') && line.includes('../components/'))

describe('button.css radius', () => {
  // The rules that set the radius have equal specificity, so the last match wins.
  const radiusRules = [
    ...readRecipe('button')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .matchAll(/([^{}]+)\{([^{}]*)\}/g),
  ].flatMap(([, selector, body]) => {
    const value = body?.match(/--button-radius:\s*([^;]+);/)?.[1]
    return selector && value ? [{ selector: selector.trim(), value }] : []
  })

  it.each(buttonContract.sizes)('keeps round and dashed buttons fully round at %s', size => {
    for (const axis of [{ shape: 'round' }, { variant: 'dashed' }]) {
      const button = document.createElement('button')
      button.className = 'a63-Button'
      Object.assign(button.dataset, { size, ...axis })
      const winner = radiusRules.filter(rule => button.matches(rule.selector)).at(-1)
      expect(winner?.value, JSON.stringify(axis)).toBe(
        'var(--a63-action-control-round-radius, var(--radius-pill))'
      )
    }
  })
})

describe('button-group.css quiet members', () => {
  // Aqua and Retro draw filled Buttons with no border (--a63-action-control-border-width: 0px).
  // A quiet member paints the segment's border, so it takes the control width instead.
  it('keep the control border width where a theme gives filled buttons none', () => {
    const rule = [...readRecipe('button-group').matchAll(/([^{}]+)\{([^{}]*)\}/g)].find(
      ([, selector, body]) =>
        selector?.includes("[data-variant='secondary']") && body?.includes('--button-border-color:')
    )
    expect(rule?.[2]).toContain(
      '--button-border-width: var(--a63-segment-border-width, var(--a63-control-border-width));'
    )
  })
})

describe('recipes.css cascade layering', () => {
  it('imports every component recipe into @layer components', () => {
    const unlayered = componentImportLines.filter(line => !line.includes('layer(components)'))
    expect(
      unlayered,
      `recipes.css component imports missing \`layer(components)\`:\n${unlayered.join('\n')}`
    ).toEqual([])
  })

  describe('responsive control sizing contracts', () => {
    it('documents why rendered size resolves at component use-sites', () => {
      expect(controlContractCss).toContain('max(calc(height * density), size-appropriate min-SIZE)')
      expect(controlContractCss).toContain('Do not cache that formula in a :root custom property')
    })

    it('keeps the rendered floor separate from the interaction floor', () => {
      // Flooring rendered height with the touch target collapses xs/sm/md to a
      // single 44px rung on every phone. See web-ios-token-parity.md.
      expect(environmentContractCss).toMatch(
        /@media \(pointer: coarse\)[\s\S]*--a63-control-min-size: 2rem/
      )
      expect(controlContractCss).toContain('Floor with --a63-control-min-size (rendered geometry)')
    })

    it('raises the target floor for coarse pointers', () => {
      expect(environmentContractCss).toMatch(
        /@media \(pointer: coarse\)[\s\S]*--a63-control-min-target: 2\.75rem/
      )
      expect(environmentContractCss).toContain('--a63-control-min-target-lg: 3rem')
      expect(environmentContractCss).toContain('--a63-control-min-target-xl: 3.25rem')
    })

    it('provides a 16px editable-text floor on narrow viewports', () => {
      expect(environmentContractCss).toMatch(
        /@media \(max-width: 40rem\)[\s\S]*--a63-editable-font-size-min: 1rem/
      )
    })

    it('keeps the standalone shadcn compatibility contract in sync', () => {
      expect(reverseCompatCss).toContain('--a63-control-min-target: 2.75rem')
      expect(reverseCompatCss).toContain('--a63-control-min-target-lg: 3rem')
      expect(reverseCompatCss).toContain('--a63-control-min-target-xl: 3.25rem')
      expect(reverseCompatCss).toContain('--a63-editable-font-size-min: 1rem')
    })

    it('gives every z-layer fallback the value of its token', () => {
      // A host without the token layer (a shadcn app) stacks by the fallback, so
      // a fallback that drifts from the token reorders overlays there.
      const primitives = readFileSync(
        join(styleSystemDir, 'tokens', 'foundation', 'primitives.css'),
        'utf8'
      )
      const layers = new Map(
        [...primitives.matchAll(/(--z-layer-[\w-]+):\s*(-?\d+)\s*;/g)].map(
          ([, name, value]) => [name, value] as const
        )
      )
      const drift: string[] = []
      for (const name of readdirSync(componentsDir)) {
        const file = join(componentsDir, name, `${name}.css`)
        if (!existsSync(file)) continue
        for (const [, layer, fallback] of readFileSync(file, 'utf8').matchAll(
          /var\(\s*(--z-layer-[\w-]+)\s*,\s*(-?\d+)\s*\)/g
        )) {
          if (layers.get(layer) !== fallback) {
            drift.push(
              `${name}.css: ${layer} falls back to ${fallback}, token is ${layers.get(layer)}`
            )
          }
        }
      }
      expect(drift).toEqual([])
    })

    it('defines every token the recipes read without a fallback in the shadcn bridge', () => {
      // A shadcn host loads only compat/a63-from-shadcn.css and recipes.css. A
      // token neither defines resolves to nothing: padding collapses to 0 and
      // selected states go transparent.
      const collect = (file: string, seen = new Set<string>()): Set<string> => {
        if (seen.has(file)) return seen
        seen.add(file)
        for (const [, path] of readFileSync(file, 'utf8').matchAll(/@import\s+['"]([^'"]+)['"]/g)) {
          if (path.startsWith('.')) collect(join(dirname(file), path), seen)
        }
        return seen
      }
      const files = [
        ...collect(join(stylesDir, 'recipes.css')),
        ...collect(join(styleSystemDir, 'compat', 'a63-from-shadcn.css')),
      ]
      const declared = new Set<string>()
      const reads = new Map<string, string>()
      for (const file of files) {
        const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
        for (const [, name] of css.matchAll(/(--a63-[\w-]+)\s*:/g)) declared.add(name)
        for (const [, name] of css.matchAll(/var\(\s*(--a63-[\w-]+)\s*\)/g)) {
          if (!reads.has(name)) reads.set(name, file.slice(repoDir.length + 1))
        }
      }
      const missing = [...reads]
        .filter(([name]) => !declared.has(name))
        .map(([name, file]) => `${name} (read in ${file})`)
      expect(missing, 'add these to packages/styles/src/compat/a63-from-shadcn.css').toEqual([])
    })

    it('exposes safe-area and dynamic viewport contracts', () => {
      expect(environmentContractCss).toContain('--a63-safe-area-top: env(safe-area-inset-top, 0px)')
      expect(environmentContractCss).toContain(
        '--a63-safe-area-bottom: env(safe-area-inset-bottom, 0px)'
      )
      expect(environmentContractCss).toContain('--a63-viewport-height: 100dvh')
    })

    it.each([
      'button',
      'button-group',
      'input',
      'menu',
      'segmented-control',
      'select',
      'tabs',
      'toggle',
    ])('%s resolves the shared size formula at its use-site', name => {
      expect(readRecipe(name)).toContain('--a63-control-height-')
      expect(readRecipe(name)).toContain('--a63-control-min-size')
    })

    it('keeps icon buttons square at their effective rendered size', () => {
      const buttonCss = readRecipe('button')
      expect(buttonCss).toContain('width: var(--button-height)')
      // Its height is its least width too: the hit area is what reaches 24px in a theme with smaller sizes.
      expect(buttonCss).toContain('min-width: var(--button-height)')
      expect(buttonCss).not.toContain('--a63-control-min-width')
      expect(buttonCss).toContain('min-height: var(--button-height)')
      expect(buttonCss).toContain('aspect-ratio: 1')
    })

    it('sizes icon-only glyphs from the icon-only ramp, and labelled ones never above it', () => {
      const buttonCss = readRecipe('button')
      for (const [size, step] of [
        ['icon-xs', 'xs'],
        ['icon-sm', 'sm'],
        ['icon', 'md'],
        ['icon-lg', 'lg'],
        ['icon-xl', 'xl'],
      ]) {
        expect(buttonCss).toMatch(
          new RegExp(
            String.raw`\[data-size='${size}'\] \{[^}]*--button-icon-size: var\(--a63-control-icon-only-size-${step}\)`
          )
        )
      }
      // The md step is the recipe's base, so it has no size selector of its own.
      for (const step of ['xs', 'sm', 'md', 'lg', 'xl']) {
        expect(buttonCss).toMatch(
          new RegExp(
            String.raw`--button-icon-size: min\(\s*var\(--a63-control-icon-size-${step}\),\s*var\(--a63-control-icon-only-size-${step}\)\s*\)`
          )
        )
      }
    })

    it.each(['button', 'button-group'])('%s retains the lg/xl size hierarchy', name => {
      const recipe = readRecipe(name)
      expect(recipe).toContain('--a63-control-min-size-lg')
      expect(recipe).toContain('--a63-control-min-size-xl')
    })

    it.each(['input', 'segmented-control', 'select', 'sidebar', 'tabs', 'toggle'])(
      '%s retains the large size hierarchy',
      name => {
        expect(readRecipe(name)).toContain('--a63-control-min-size-lg')
      }
    )

    it.each(['button', 'segmented-control', 'tabs'])(
      '%s floors compact labels at the rendered floor in both dimensions',
      name => {
        expect(readRecipe(name)).toContain('min-width: var(--a63-control-min-size)')
      }
    )

    // Decision 2026-12-14: visual size follows the design language and the input
    // only adds hit area. So a touch target (--a63-control-min-target*,
    // --a63-row-min-target) may size an invisible ::before/::after or feed a
    // custom property (a cancelled scroll bleed); never a painted box's own
    // height, width, margin or padding, which would grow it on every touch screen.
    // Boxes that paint nothing, so a touch target may size them directly.
    const PAINTS_NOTHING = [
      // input-otp's field over the slots: transparent text, caret and box.
      '.a63-InputOTP-input',
    ]
    it('sizes no painted box by a touch target', () => {
      const offenders: string[] = []
      for (const name of readdirSync(componentsDir)) {
        const file = join(componentsDir, name, `${name}.css`)
        if (!existsSync(file)) continue
        const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
        for (const [, selector = '', body = ''] of css.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
          if (/::?(?:before|after)/.test(selector)) continue
          if (PAINTS_NOTHING.includes(selector.trim())) continue
          for (const declaration of body.split(';')) {
            const colon = declaration.indexOf(':')
            const property = declaration.slice(0, colon).trim()
            if (property.startsWith('--')) continue
            if (/-min-target/.test(declaration.slice(colon + 1))) {
              offenders.push(`${name}: ${selector.trim().replace(/\s+/g, ' ')} { ${property} }`)
            }
          }
        }
      }
      expect(offenders).toEqual([])
    })

    it('segmented-control dips a pressed segment content, not the measured segment box', () => {
      const recipe = readRecipe('segmented-control')
      expect(recipe).toMatch(
        /\.a63-SegmentedControl-item:active:not\(\[data-disabled\]\) > span \{\s*transform:/
      )
      expect(recipe).not.toMatch(
        /\.a63-SegmentedControl-item:active(?![^{]*> span)[^{]*\{[^}]*transform/
      )
    })

    it.each(['filled', 'plain'])('textarea draws the %s variant as Input does', variant => {
      // Input's generated box is an Input or an InputGroup: `:is(.a63-InputGroup, .a63-Input…)`.
      expect(readRecipe('input')).toMatch(
        new RegExp(String.raw`\.a63-Input[^{]*\[data-variant='${variant}'\]`)
      )
      // Textarea's generated root keeps an unstyled box out of every variant.
      expect(readRecipe('textarea')).toMatch(
        new RegExp(
          String.raw`\.a63-Textarea(?::not\(\[data-unstyled\]\))?\[data-variant='${variant}'\]`
        )
      )
    })

    it('never floors a rendered height ramp with the interaction target', () => {
      // The regression this guards: max(height, min-target) as RENDERED geometry
      // collapses xs/sm/md to one 44px rung on every phone, because
      // `@media (pointer: coarse)` raises min-target to 2.75rem automatically.
      // Square icon buttons are the one declared exception — see button.css.
      const heightFloor = new RegExp(
        String.raw`([^{}]*)\{[^{}]*--[a-z-]+-height: max\(\s*` +
          String.raw`calc\(var\(--a63-control-height-[a-z0-9]+\) \* var\(--a63-density-scale, 1\)\),\s*` +
          String.raw`var\(--a63-control-min-target`,
        'g'
      )
      const offenders: string[] = []

      for (const line of componentImportLines) {
        const name = /components\/([^/]+)\//.exec(line)?.[1]
        if (!name) continue
        for (const match of readRecipe(name).matchAll(heightFloor)) {
          const selector = match[1].trim().split('\n').at(-1) ?? ''
          offenders.push(`${name} → ${selector}`)
        }
      }

      expect(
        offenders,
        `Recipes flooring rendered height with --a63-control-min-target:\n${offenders.join('\n')}`
      ).toEqual([])
    })

    it('keeps icon buttons on the same rendered ramp as text buttons', () => {
      // Regression guard: flooring icon buttons at the interaction target put a
      // 44px icon button beside a 32px text button in the same toolbar row on
      // coarse pointers. Same size token must mean same height.
      const buttonCss = readRecipe('button')
      expect(
        buttonCss.match(
          /\[data-size='icon[^']*'\] \{\s*--button-height: max\([^;]*--a63-control-min-target/g
        )
      ).toBeNull()
      expect(
        buttonCss.match(
          /\[data-size='icon[^']*'\] \{\s*--button-height: max\([^;]*--a63-control-min-size/g
        )
      ).toHaveLength(5)
    })

    it.each(['button', 'toggle'])('%s expands its touch target without inflating the box', name => {
      const recipe = readRecipe(name)
      expect(recipe).toMatch(/::before \{[^}]*min-height: var\(--a63-control-min-target\)/)
    })

    it('never clips the button root, so the hit target survives in every theme', () => {
      // Clipping the root (overflow: hidden) also clips the ::before hit area,
      // which left Aqua icon buttons with a 24-32px coarse-pointer target. The
      // icon gloss clips itself instead, to the button radius.
      const themeDir = join(styleSystemDir, 'themes')
      const glossThemes = readdirSync(themeDir)
        .filter(
          file => file.endsWith('.css') && file !== 'index.css' && !file.endsWith('.native.css')
        )
        .filter(file =>
          readWithNative(join(themeDir, file)).includes('--a63-action-control-highlight:')
        )
        .map(file => file.replace('.css', ''))
      expect(glossThemes).toEqual(['aqua'])

      const buttonCss = readRecipe('button')
      const rootBlocks = [...buttonCss.matchAll(/([^{}]*)\{([^{}]*)\}/g)].filter(
        ([, selector]) => /\.a63-Button(?![-\w])/.test(selector) && !selector.includes('::')
      )
      const clipping = rootBlocks
        .filter(([, selector, body]) => {
          const last = selector.split(',').map(part => part.trim())
          return (
            /overflow:\s*(?:hidden|clip)/.test(body) &&
            last.some(part => /\.a63-Button(?:\[[^\]]*\])*$/.test(part))
          )
        })
        .map(([selector]) => selector.trim())
      expect(clipping).toEqual([])
      expect(buttonCss).toMatch(
        /\.a63-Button\[data-size\^='icon'\]:not\(\[data-variant='ghost'\]\)::after \{[^}]*clip-path: inset\(0 round var\(--button-radius\)/
      )
    })

    it('select resolves every supported visual dimension from the control and field contracts', () => {
      const recipe = readRecipe('select')
      for (const token of [
        '--a63-control-height-sm',
        '--a63-control-height-md',
        '--a63-control-height-lg',
        '--a63-control-padding-inline-sm',
        '--a63-control-padding-inline-md',
        '--a63-control-padding-inline-lg',
        '--a63-control-font-size-sm',
        '--a63-control-font-size-md',
        '--a63-control-font-size-lg',
        '--a63-control-icon-size-sm',
        '--a63-control-icon-size-md',
        '--a63-control-icon-size-lg',
        '--a63-field-background',
        '--a63-field-border',
        '--a63-field-radius',
        '--a63-field-shadow',
        '--a63-field-focus-border',
        '--a63-field-focus-ring',
      ]) {
        expect(recipe).toContain(token)
      }
      expect(recipe).toContain('min-height: var(--select-height)')
      expect(recipe).toContain('touch-action: manipulation')
    })

    it('keeps calendar and slider control geometry on the environment token axis', () => {
      const calendar = readRecipe('calendar')
      const slider = readRecipe('slider')

      expect(calendar).toContain('--a63-control-height-lg')
      expect(calendar).toContain('--a63-control-min-size')
      expect(calendar).toContain('--a63-control-icon-size-md')
      expect(slider).toContain('--slider-thumb: calc(var(--a63-control-icon-size-md) * 0.75)')
      expect(calendar).not.toMatch(
        /@media[\s\S]{0,200}\.a63-Calendar\s*\{[\s\S]{0,100}--calendar-cell-size/
      )
      expect(slider).not.toMatch(/@media[\s\S]{0,200}\.a63-Slider\s*\{[\s\S]{0,100}--slider-thumb/)
    })

    it.each(['badge', 'checkbox', 'radio', 'resizable', 'switch'])(
      '%s preserves compact visuals with a minimum interaction area',
      name => {
        expect(readRecipe(name)).toContain('--a63-control-min-target')
      }
    )

    it.each(['badge', 'checkbox', 'radio'])(
      '%s reserves layout space up to the rendered floor around a compact control',
      name => {
        expect(readRecipe(name)).toContain('calc((var(--a63-control-min-size) - var(--')
      }
    )

    it.each([
      'button-group',
      'menubar',
      'navigation-menu',
      'pagination',
      'segmented-control',
      'tabs',
    ])('%s defines a narrow inline overflow policy', name => {
      const recipe = readRecipe(name)
      expect(recipe).toContain('overflow-x: auto')
      expect(recipe).toContain('overscroll-behavior-inline: contain')
    })

    it.each(['alert-dialog', 'dialog', 'drawer', 'sheet'])(
      '%s accounts for viewport safe areas',
      name => {
        const recipe = readRecipe(name)
        expect(recipe).toContain('--a63-safe-area-')
        expect(recipe).toContain('--a63-viewport-height')
      }
    )

    it.each(['menubar', 'navigation-menu', 'resizable', 'segmented-control', 'tabs'])(
      '%s guards decorative hover feedback by input capability',
      name => {
        expect(readRecipe(name)).toContain('@media (hover: hover)')
      }
    )

    it.each(['command', 'input', 'input-otp', 'select', 'textarea'])(
      '%s applies the mobile editable-font floor',
      name => {
        expect(readRecipe(name)).toContain('--a63-editable-font-size-min')
      }
    )

    const appFixtures = ['design-system', 'learn']
      .map(app => ({ app, htmlPath: join(repoDir, 'apps', app, 'index.html') }))
      .filter(({ htmlPath }) => existsSync(htmlPath))

    if (appFixtures.length > 0) {
      it.each(appFixtures)('$app enables edge-to-edge safe areas', ({ htmlPath }) => {
        const html = readFileSync(htmlPath, 'utf8')
        expect(html).toContain('viewport-fit=cover')
      })
    }
  })

  it('imports every component recipe CSS file (none forgotten → none loaded unlayered)', () => {
    const recipeDirs = readdirSync(componentsDir, { withFileTypes: true })
      .filter(entry => entry.isDirectory())
      .map(entry => entry.name)
      .filter(name => existsSync(join(componentsDir, name, `${name}.css`)))

    const missing = recipeDirs.filter(
      name => !recipesCss.includes(`../components/${name}/${name}.css`)
    )
    expect(missing, `component recipes not imported by recipes.css: ${missing.join(', ')}`).toEqual(
      []
    )
  })

  it('publishes every recipe recipes.css imports as a ./recipes subpath', () => {
    const { exports } = JSON.parse(
      readFileSync(join(stylesDir, '..', '..', 'package.json'), 'utf8')
    ) as {
      exports: Record<string, unknown>
    }
    const targets = new Set(Object.values(exports).filter(target => typeof target === 'string'))
    // Layout, media and theme recipes live outside src/components, and an app
    // that loads a subset of the recipes needs a path to those too.
    const sources = [...recipesCss.matchAll(/@import\s+'\.\.\/([^']+)\.css'/g)].map(
      match => match[1] ?? ''
    )
    expect(sources).toContain('layout/page-layout')

    const missing = sources.filter(source => !targets.has(`./src/${source}.css`))
    expect(missing, `recipes without a package export: ${missing.join(', ')}`).toEqual([])
  })

  it('keeps the scoped reset in @layer base (so recipes still override it)', () => {
    expect(resetCss).toMatch(/@layer\s+base\b/)
  })
})

/* WCAG 1.4.11: rating stars are graphics that carry the score. Their two
   colours are pairs contrast.browser.test.ts (packages/styles) holds at 3:1 on
   the page and the panel, and on and off differ by shape (fill vs outline), not
   only by hue. */
describe('rating stars', () => {
  const css = readRecipe('rating')
  // Outside every @media block (reduced motion, hover, forced colors).
  const base = css.replace(/@media[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}/g, '')

  it('draws on stars in the warning accent and off stars in the input border colour', () => {
    expect(base).toMatch(
      /--rating-on:\s*var\(--a63-rating-on-color, var\(--a63-status-warning\)\);/
    )
    expect(base).toMatch(/--rating-off:\s*var\(--a63-border-input\);/)
  })

  it('fills on stars and draws off stars as outlines', () => {
    expect(base).toMatch(/\.a63-Rating \.a63-Rating-item \{[^}]*--rating-glyph-fill:\s*none;/)
    expect(base).toMatch(
      /\.a63-Rating-icon > :where\(svg\) \{[^}]*fill:\s*var\(--rating-glyph-fill\);/
    )
    expect(base).toMatch(
      /\.a63-Rating \.a63-Rating-item\[data-on\] \{[^}]*--rating-glyph-fill:\s*var\(--rating-on-fill\);/
    )
    expect(base).toMatch(
      /\.a63-Rating-icon--filled \{[^}]*--rating-glyph-fill:\s*var\(--rating-on-fill\);/
    )
    expect(base).toMatch(/--rating-on-fill:\s*var\(--a63-rating-on-background, currentColor\);/)
  })
})

describe('state that survives forced colors', () => {
  /* Forced colors (Windows High Contrast) replace fills and text colours with
     system colours and drop shadows and gradients, so a state drawn by colour
     alone vanishes. These recipes repaint their selected, pressed, checked or
     highlighted state in the system selection colours. */
  it.each([
    'command',
    'menu',
    'navigation-menu',
    'panel-setting-button',
    'progress',
    'radio',
    'rating',
    'segmented-control',
    'tabs',
    'toggle',
    'toggle-group',
  ])('%s repaints its state under forced colors', name => {
    expect(readRecipe(name)).toMatch(/@media \(forced-colors: active\)[\s\S]*Highlight/)
  })

  it('keeps the typing indicator dots visible under forced colors', () => {
    expect(readRecipe('chat-typing-indicator')).toMatch(
      /@media \(forced-colors: active\)[\s\S]*\.a63-ChatTypingIndicator-dot[\s\S]*CanvasText/
    )
  })

  it('draws a navigation menu link focus ring as an inset outline', () => {
    const focus = readRecipe('navigation-menu').match(
      /\.a63-NavigationMenu-link:focus-visible \{[^}]*\}/
    )?.[0]
    expect(focus).toContain('outline-width: var(--a63-control-focus-ring-width)')
    expect(focus).toContain('outline-style: solid')
    expect(focus).toContain('outline-offset: calc(-1 * var(--a63-control-focus-ring-width))')
  })

  it('draws the menu keyboard target with an inset focus outline', () => {
    const focus = readRecipe('menu').match(
      /\.a63-Menu-item:focus-visible,\s*\.a63-Autocomplete-item\[data-highlighted\] \{[^}]*\}/
    )?.[0]
    expect(focus).toContain('outline: var(--a63-control-focus-ring-width) solid')
    expect(focus).toContain('outline-offset: calc(-1 * var(--a63-control-focus-ring-width))')
    // A theme may set a highlighted row's ring to 0 and let the fill mark the row (Modern); forced colors
    // drop the fill, so the ring keeps the control width there.
    expect(readRecipe('menu')).toMatch(
      /@media \(forced-colors: active\) \{\s*\.a63-Menu-item\[data-highlighted\]:focus-visible,\s*\.a63-Autocomplete-item\[data-highlighted\] \{\s*outline-width: var\(--a63-control-focus-ring-width\);/
    )
  })

  it('fills the active Command result and preserves the search focus cue in forced colors', () => {
    const css = readRecipe('command')
    expect(css).toMatch(
      /\.a63-Command-item\[data-highlighted\] \{[^}]*background-color: var\(\s*--a63-menu-highlight-background,/
    )
    expect(css).not.toMatch(/\.a63-Command-item[^\n{]*\[data-highlighted\][^{]*\{[^}]*outline:/)
    expect(css).toMatch(
      /@media \(forced-colors: active\) \{\s*\.a63-Command-input-wrapper:has\(> \.a63-Command-input:focus-visible\)::before \{\s*border-block-end: 1px solid CanvasText;/
    )
  })

  it('marks the current navigation menu link apart from its hover fill', () => {
    const active = readRecipe('navigation-menu').match(
      /\.a63-NavigationMenu-link\[data-active\] \{[^}]*\}/
    )?.[0]
    // The selected plate, not the hover fill, and no weight change that would
    // reflow the row when the current page moves.
    expect(active).toContain('var(--a63-selected-background)')
    expect(active).not.toContain('font-weight')
  })

  it('draws a pressed neutral toggle in the neutral solid, not the segment plate', () => {
    const toggle = readRecipe('toggle')
    expect(toggle).toContain(
      '--toggle-on-background: var(--a63-toggle-on-background, var(--a63-action-neutral))'
    )
    expect(toggle).not.toContain('--a63-segment-selected-background')
  })

  it('keeps menu group labels at full text-secondary contrast', () => {
    const label = readRecipe('menu').match(/\.a63-Menu-label \{[^}]*\}/)?.[0]
    expect(label).toBeDefined()
    expect(label).not.toContain('opacity')
  })

  it('does not draw a still indeterminate progress bar as a partial fill', () => {
    expect(readRecipe('progress')).toMatch(
      /prefers-reduced-motion: reduce[\s\S]*\[data-indeterminate\] \{\s*width: 100%;/
    )
  })
})
