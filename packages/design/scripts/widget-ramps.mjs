/**
 * The widget ramps (components/widget-type/recipe.json): the type ramp and the body insets are
 * one source for two renderers. The web binding prints them as widget-units.css; this prints the
 * same values as a TypeScript module the layout helpers read (widgetTypeDesignPx,
 * widgetInsetPx), so no ramp value is written twice.
 */
export const widgetRampsSource = 'components/widget-type/recipe.json'
export const widgetRampsOutput = 'packages/ui-react/src/widgets/layout/widget-ramps.generated.ts'

const SIZES = ['small', 'medium', 'large']

/** A recipe value the ramps hold: a bare number, or a dimension in `unit`. */
function number(value, unit, where) {
  if (typeof value === 'number' && unit === undefined) return value
  if (value && Array.isArray(value.dim) && value.dim[1] === unit) return value.dim[0]
  throw new Error(`${widgetRampsSource}: ${where} is not a ${unit ?? 'number'}`)
}

/** A role's weight: the token the styles read, and its value in the default typeface. */
const WEIGHTS = {
  '--font-weight-normal': 400,
  '--font-weight-medium': 500,
  '--font-weight-semibold': 600,
  '--font-weight-bold': 700,
}
function weight(value, where) {
  const weightVar = value?.var
  if (!(weightVar in WEIGHTS))
    throw new Error(
      `${widgetRampsSource}: ${where} is not one of ${Object.keys(WEIGHTS).join(', ')}`
    )
  return { weight: WEIGHTS[weightVar], weightVar }
}

/** The type ramp by role and the body inset and gap by footprint, from the recipe's rules. */
export function widgetRamps(recipe) {
  const type = {}
  const inset = {}
  const gap = {}
  let icon
  for (const rule of recipe.rules) {
    const { role, insetSize } = rule.when
    if (rule.part === 'chrome-icon')
      icon = {
        designPx: number(rule.slots.px, undefined, 'chrome icon px'),
        floorPx: number(rule.slots.floor, 'px', 'chrome icon floor'),
      }
    if (role !== undefined) {
      const at = `role ${role}`
      const steps = SIZES.map(size => number(rule.slots[size], undefined, `${at} ${size}`))
      const props = rule.properties
      type[role] = {
        designPx: steps.every(step => step === steps[0])
          ? steps[0]
          : Object.fromEntries(SIZES.map((size, index) => [size, steps[index]])),
        ...weight(props['font-weight'], `${at} font-weight`),
        ...(props['letter-spacing']
          ? { trackingEm: number(props['letter-spacing'], 'em', `${at} letter-spacing`) }
          : {}),
        ...(props['text-transform'] ? { transform: props['text-transform'].keyword } : {}),
        leading: number(props['line-height'], undefined, `${at} line-height`),
        floorPx: number(rule.slots.floor, 'px', `${at} floor`),
      }
    }
    if (insetSize !== undefined) {
      inset[insetSize] = number(rule.slots.inset, undefined, `inset ${insetSize}`)
      gap[insetSize] = number(rule.slots['inset-gap'], undefined, `inset gap ${insetSize}`)
    }
  }
  for (const [name, table] of Object.entries({ inset, gap }))
    for (const size of SIZES)
      if (table[size] === undefined)
        throw new Error(`${widgetRampsSource}: no ${name} for the ${size} footprint`)
  if (!icon) throw new Error(`${widgetRampsSource}: no chrome-icon rule`)
  return { type, icon, inset, gap }
}

/** The TypeScript module, after the banner. */
export function renderWidgetRamps(recipe, banner) {
  const { type, icon, inset, gap } = widgetRamps(recipe)
  const literal = value => JSON.stringify(value, null, 2)
  return `${banner}

/**
 * The widget type ramp: each role's design-px (one value, or one per footprint), weight (its
 * default value and the token that follows the app font), tracking, case, unitless leading and floor in CSS px. widget-units.css prints the same values as classes.
 */
export const WIDGET_TYPE_RAMP_VALUES = ${literal(type)} as const

/** The glyph beside chrome type: its design-px and its floor in CSS px. */
export const WIDGET_CHROME_ICON_VALUES = ${literal(icon)} as const

/** The body inset in design px, per footprint. */
export const WIDGET_BODY_INSET_VALUES = ${literal(inset)} as const

/** The body's stack gap in design px, per footprint. */
export const WIDGET_BODY_GAP_VALUES = ${literal(gap)} as const
`
}
