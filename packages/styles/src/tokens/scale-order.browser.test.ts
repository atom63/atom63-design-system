/**
 * Scale order: every ladder keeps its order on every combination of the axes that move it.
 *
 * The bugs behind this file each broke a ladder on one combination nobody looked at: touch
 * raised the control floor until Tabs xs and sm, and Select sm and md, drew at one height (#801,
 * fixed by #816); a nested type scale lost the plain type steps (#657); a widget role shared
 * another's leading (#327). Example tests pin a few combinations. This file walks all of them:
 *
 * - the control sizes a recipe draws (`max(height × density, min-size)`, as density.browser.test.ts
 *   writes it) grow strictly from xs to xl, on every theme × density × design language × form
 *   factor × input, so a size step never collapses into its neighbour;
 * - the text roles grow (never shrink) from caption 2 to display hero, and so do the t-shirt
 *   steps, on every theme × type scale × design language × form factor, and every role's line
 *   height is at least its size;
 * - the spacing hierarchy steps up strictly, tight < item < group < section, on every density ×
 *   design language × form factor (rule 18);
 * - the radius steps grow (never shrink) on every theme × radius axis value;
 * - the public motion durations grow from instant to slow, at rest, on every theme;
 * - the z layers stack in the order `Z_LAYERS` publishes.
 */
import { afterEach, describe, expect, it } from 'vitest'

import { Z_LAYERS } from '../../generated/z-layers.js'
import { resetRoot } from '../test/apply-styles'
import { themeIds } from '../test/themes'

type Axes = Record<string, readonly (string | null)[]>

const THEMES = [null, ...themeIds]
const AXES = {
  theme: THEMES,
  density: [null, 'compact', 'comfortable'],
  language: [null, 'web', 'ios'],
  formFactor: [null, 'phone'],
  input: [null, 'pointer', 'touch', 'keyboard'],
  typeScale: [null, 'compact', 'normal', 'comfortable', 'large'],
  radius: [null, 'none', 'subtle', 'default', 'round'],
} as const satisfies Axes

const ATTRIBUTE: Record<keyof typeof AXES, string> = {
  theme: 'data-a63-theme',
  density: 'data-a63-density',
  language: 'data-a63-design-language',
  formFactor: 'data-a63-form-factor',
  input: 'data-a63-input',
  typeScale: 'data-a63-type-scale',
  radius: 'data-a63-radius',
}

type Combo = Partial<Record<keyof typeof AXES, string | null>>

/** Every combination of the named axes. */
function combinations(names: readonly (keyof typeof AXES)[]): Combo[] {
  return names.reduce<Combo[]>(
    (acc, name) => acc.flatMap(combo => AXES[name].map(value => ({ ...combo, [name]: value }))),
    [{}]
  )
}

const label = (combo: Combo) =>
  Object.entries(combo)
    .filter(([, value]) => value)
    .map(([name, value]) => `${name}=${value}`)
    .join(' ') || 'defaults'

/** A scope carrying the combination, the way UIProvider stamps a nested region. */
function scope(combo: Combo): HTMLElement {
  const element = document.createElement('div')
  for (const [name, value] of Object.entries(combo))
    if (value) element.setAttribute(ATTRIBUTE[name as keyof typeof AXES], value)
  document.body.append(element)
  return element
}

/** The px a property renders at for a CSS expression, inside `parent`. */
function px(parent: HTMLElement, property: string, expression: string): number {
  const probe = document.createElement('div')
  probe.style.setProperty(property, expression)
  parent.append(probe)
  const value = Number.parseFloat(getComputedStyle(probe).getPropertyValue(property))
  probe.remove()
  return value
}

afterEach(() => {
  document.body.replaceChildren()
  resetRoot()
})

/** Problems where a ladder steps the wrong way (`strict` rejects equal neighbours too). */
function order(
  where: string,
  steps: readonly string[],
  values: readonly number[],
  strict: boolean
): string[] {
  const problems: string[] = []
  for (let i = 1; i < steps.length; i++) {
    const [a, b] = [values[i - 1] ?? Number.NaN, values[i] ?? Number.NaN]
    if (Number.isNaN(a) || Number.isNaN(b))
      problems.push(`${where}: ${steps[i - 1]} or ${steps[i]} does not resolve`)
    else if (strict ? !(b > a) : !(b >= a))
      problems.push(`${where}: ${steps[i - 1]} ${a}px, ${steps[i]} ${b}px`)
  }
  return problems
}

const CONTROL_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const
/** The height a control recipe draws a size at (button.css, input.css and the rest). */
const controlHeight = (size: string) =>
  `max(calc(var(--a63-control-height-${size}) * var(--a63-density-scale, 1)), var(--a63-control-min-size))`

const TEXT_ROLES = [
  'caption-2',
  'caption-1',
  'footnote',
  'subhead',
  'callout',
  'body',
  'headline',
  'title-3',
  'title-2',
  'title-1',
  'large-title',
  'display',
  'display-large',
  'display-hero',
] as const
const TEXT_STEPS = [
  '2xs',
  'xs',
  'sm',
  'base',
  'md',
  'lg',
  'xl',
  '2xl',
  '3xl',
  '4xl',
  '5xl',
  '6xl',
  '7xl',
  '8xl',
  '9xl',
] as const
const SPACING = ['tight', 'item', 'group', 'section'] as const
const RADII = ['2xs', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl'] as const
const DURATIONS = ['instant', 'fast', 'normal', 'slow'] as const

describe('scale order on every combination of axes', () => {
  it('control sizes grow strictly from xs to xl', () => {
    const combos = combinations(['theme', 'density', 'language', 'formFactor', 'input'])
    const problems = combos.flatMap(combo => {
      const element = scope(combo)
      const heights = CONTROL_SIZES.map(size => px(element, 'height', controlHeight(size)))
      element.remove()
      return order(label(combo), CONTROL_SIZES, heights, true)
    })
    expect(combos.length).toBe(360)
    expect(problems).toEqual([])
  })

  it('text roles and steps never shrink, and every role leads at least its size', () => {
    const combos = combinations(['theme', 'typeScale', 'language', 'formFactor'])
    const problems = combos.flatMap(combo => {
      const element = scope(combo)
      const roles = TEXT_ROLES.map(role => px(element, 'font-size', `var(--text-${role})`))
      const steps = TEXT_STEPS.map(step => px(element, 'font-size', `var(--text-${step})`))
      const leading = TEXT_ROLES.flatMap(role => {
        const probe = document.createElement('div')
        probe.style.fontSize = `var(--text-${role})`
        probe.style.lineHeight = `var(--text-${role}--line-height)`
        element.append(probe)
        const style = getComputedStyle(probe)
        const [size, line] = [
          Number.parseFloat(style.fontSize),
          Number.parseFloat(style.lineHeight),
        ]
        return line >= size ? [] : [`${label(combo)}: ${role} leads ${line}px at ${size}px`]
      })
      element.remove()
      return [
        ...order(`${label(combo)} roles`, TEXT_ROLES, roles, false),
        ...order(`${label(combo)} steps`, TEXT_STEPS, steps, false),
        ...leading,
      ]
    })
    expect(combos.length).toBe(150)
    expect(problems).toEqual([])
  })

  it('the spacing hierarchy steps up strictly', () => {
    const combos = combinations(['theme', 'density', 'language', 'formFactor'])
    const problems = combos.flatMap(combo => {
      const element = scope(combo)
      const values = SPACING.map(step => px(element, 'height', `var(--a63-spacing-${step})`))
      element.remove()
      return order(label(combo), SPACING, values, true)
    })
    expect(problems).toEqual([])
  })

  it('radius steps never shrink', () => {
    const combos = combinations(['theme', 'radius'])
    const problems = combos.flatMap(combo => {
      const element = scope(combo)
      const values = RADII.map(step => px(element, 'width', `var(--radius-${step})`))
      element.remove()
      return order(label(combo), RADII, values, false)
    })
    expect(problems).toEqual([])
  })

  it('motion durations grow from instant to slow', () => {
    const problems = combinations(['theme']).flatMap(combo => {
      const element = scope(combo)
      const values = DURATIONS.map(step => {
        const probe = document.createElement('div')
        probe.style.transitionDuration = `var(--a63-motion-duration-${step})`
        element.append(probe)
        const value = Number.parseFloat(getComputedStyle(probe).transitionDuration) * 1000
        probe.remove()
        return value
      })
      element.remove()
      return order(label(combo), DURATIONS, values, false)
    })
    expect(problems).toEqual([])
  })

  it('z layers stack in the published order', () => {
    const element = scope({})
    const entries = Object.entries(Z_LAYERS).sort(([, a], [, b]) => a - b)
    const problems = entries.flatMap(([name, value]) => {
      const probe = document.createElement('div')
      probe.style.zIndex = `var(--z-layer-${name})`
      probe.style.position = 'relative'
      element.append(probe)
      const rendered = Number(getComputedStyle(probe).zIndex)
      return rendered === value ? [] : [`${name}: renders ${rendered}, published ${value}`]
    })
    expect(problems).toEqual([])
  })
})
