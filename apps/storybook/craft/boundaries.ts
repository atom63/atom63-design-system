/**
 * The runtime checks of the composition policy `one-boundary` (ADR 0010,
 * Phase 6; packages/design/policies/composition.json): a surface draws its
 * edge with one of a border, a fill that stands out from what it sits on, or
 * a shadow, and an outlined surface does not sit directly inside another.
 *
 * Only surfaces count (YZ, 2026-12-13, DECISIONS.md): the system's cards,
 * frames, panels and popups, and any element painted with a public surface
 * token. Controls draw border, fill and shadow together by design.
 */
import composition from '../../../packages/design/policies/composition.json'

export interface BoundaryViolation {
  rule: 'one-boundary' | 'nested-outline'
  element: string
  detail: string
}

const policy = (id: string) => {
  const found = composition.policies.find(item => item.id === id)
  if (!found || !('max' in found) || typeof found.max !== 'number') {
    throw new Error(`packages/design/policies/composition.json: ${id} needs a max`)
  }
  return found.max
}

/** The most edges a surface may draw (policy `one-boundary`). */
export const BOUNDARY_BUDGET = policy('one-boundary')

/**
 * How far a fill must sit from its host, as a distance in OKLab, to read as
 * an edge. 0.02 is about the step between two neighbouring neutral surfaces
 * (page and muted are 0.027 apart in the light default look).
 */
export const FILL_EDGE = 0.02

/** The system's surfaces that sit in the page. */
const IN_FLOW = ['card', 'frame', 'frame-panel', 'connected-panel', 'widget-card']
/**
 * The system's surfaces that float over the page. Their fill hides what is
 * under them, so it is not an edge, and their outer shadow is their elevation,
 * which says how high they float, not where they end: a floating surface
 * draws one edge plus its elevation (policy `one-boundary`).
 */
const FLOATING = [
  'popover-content',
  'dialog-popup',
  'alert-dialog-popup',
  'sheet-popup',
  'dropdown-menu-content',
  'context-menu-content',
  'select-popup',
  'hover-card-content',
  'preview-card-content',
]
const slotSelector = (slots: readonly string[]) =>
  slots.map(slot => `[data-slot="${slot}"]`).join(', ')
export const SURFACE_SELECTOR = slotSelector([...IN_FLOW, ...FLOATING])
const FLOATING_SELECTOR = slotSelector(FLOATING)

const CONTROL_SELECTOR =
  'button, a, input, select, textarea, [role="button"], [role="link"], [role="tab"], [role="option"], [role="menuitem"], [role="switch"], [role="checkbox"], [role="radio"], [role="slider"], [role="combobox"]'

/** Public tokens whose colour marks a consumer's own element as a surface. */
const SURFACE_TOKENS = ['--a63-surface-panel', '--a63-surface-muted', '--a63-surface-overlay']
/** The surface materials: a fill in one of these is the surface itself, not an edge. */
const MATERIAL_TOKENS = ['--a63-surface-panel', '--a63-surface-overlay']

/**
 * The images a theme lays over its surface material (Aqua's gloss, Terminal's
 * scanlines). They are the material, like the panel colour under them, so a
 * surface painting only these draws no edge (YZ, 2026-12-13: a surface's own
 * material is not an edge).
 */
const MATERIAL_IMAGE_TOKENS = [
  '--a63-surface-gloss',
  '--a63-surface-texture-image',
  '--a63-overlay-gloss',
  '--a63-overlay-texture-image',
]

/** The top-level layers of a computed `background-image`, without `none`. */
function imageLayers(value: string) {
  const layers: string[] = []
  let depth = 0
  let start = 0
  for (let index = 0; index < value.length; index += 1) {
    const char = value[index]
    if (char === '(') depth += 1
    else if (char === ')') depth -= 1
    else if (char === ',' && depth === 0) {
      layers.push(value.slice(start, index))
      start = index + 1
    }
  }
  layers.push(value.slice(start))
  return layers.map(layer => layer.trim()).filter(layer => layer !== '' && layer !== 'none')
}

/**
 * Whether every image layer `element` paints is one of the material images
 * its theme resolves `MATERIAL_IMAGE_TOKENS` to. A hidden probe inside the
 * element reads each token back as a computed image.
 */
function paintsOnlyMaterialImages(element: Element, image: string) {
  const layers = imageLayers(image)
  if (layers.length === 0) return true
  const probe = element.ownerDocument.createElement('span')
  probe.style.display = 'none'
  element.append(probe)
  try {
    const material = new Set(
      MATERIAL_IMAGE_TOKENS.flatMap(token => {
        probe.style.backgroundImage = `var(${token})`
        return imageLayers(getComputedStyle(probe).backgroundImage)
      })
    )
    return layers.every(layer => material.has(layer))
  } finally {
    probe.remove()
  }
}

/**
 * Whether `fill` is the colour one of `tokens` resolves to on `element`. A
 * token's computed value can be an unresolved `color-mix()`, so a hidden
 * probe inside the element paints it and reads the colour back.
 */
function matchesToken(element: Element, fill: Rgba, tokens: readonly string[]) {
  const probe = element.ownerDocument.createElement('span')
  probe.style.display = 'none'
  element.append(probe)
  try {
    return tokens.some(token => {
      probe.style.backgroundColor = `var(${token})`
      const value = toRgba(getComputedStyle(probe).backgroundColor)
      return (
        value !== null && value[3] > 0 && value.every((channel, index) => channel === fill[index])
      )
    })
  } finally {
    probe.remove()
  }
}

// ---------------------------------------------------------------------------
// Colour

type Rgba = [number, number, number, number]

let context: CanvasRenderingContext2D | null = null
/** Any CSS colour as 8-bit sRGB with alpha, by letting a canvas paint it. */
export function toRgba(color: string): Rgba | null {
  context ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext(
    '2d',
    { willReadFrequently: true }
  )
  if (!context || !color.trim()) return null
  context.clearRect(0, 0, 1, 1)
  context.fillStyle = '#010203'
  context.fillStyle = color
  // An unparseable colour leaves the sentinel; a real #010203 is never drawn.
  if (context.fillStyle === '#010203' && !/^#010203$/i.test(color.trim())) return null
  context.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
  return [r, g, b, a / 255]
}

function linear(channel: number) {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

function oklab([r, g, b]: Rgba): [number, number, number] {
  const [lr, lg, lb] = [linear(r), linear(g), linear(b)]
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

/** `top` laid over the opaque `bottom`. */
function over(top: Rgba, bottom: Rgba): Rgba {
  const a = top[3]
  return [
    top[0] * a + bottom[0] * (1 - a),
    top[1] * a + bottom[1] * (1 - a),
    top[2] * a + bottom[2] * (1 - a),
    1,
  ]
}

export function distance(a: Rgba, b: Rgba): number {
  const [l1, a1, b1] = oklab(a)
  const [l2, a2, b2] = oklab(b)
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2)
}

/** The opaque colour an element is painted on: its ancestors' fills, composited, over white. */
function hostColor(element: Element): Rgba {
  const layers: Rgba[] = []
  for (let node = element.parentElement; node; node = node.parentElement) {
    const fill = toRgba(getComputedStyle(node).backgroundColor)
    if (fill && fill[3] > 0) {
      layers.push(fill)
      if (fill[3] >= 1) break
    }
  }
  return layers.reduceRight<Rgba>((under, layer) => over(layer, under), [255, 255, 255, 1])
}

// ---------------------------------------------------------------------------
// Edges

/** Splits a computed `box-shadow` into its layers (commas inside colours stay). */
function shadowLayers(value: string): string[] {
  const layers: string[] = []
  let depth = 0
  let start = 0
  for (let index = 0; index < value.length; index++) {
    const char = value[index]
    if (char === '(') depth++
    else if (char === ')') depth--
    else if (char === ',' && depth === 0) {
      layers.push(value.slice(start, index))
      start = index + 1
    }
  }
  layers.push(value.slice(start))
  return layers.map(layer => layer.trim()).filter(Boolean)
}

/**
 * An outer shadow that reads as an edge: a visible colour and more than a
 * contact shadow's offset or blur. Inset highlights are gloss, not an edge.
 */
export function drawsShadow(boxShadow: string): boolean {
  if (boxShadow === 'none') return false
  return shadowLayers(boxShadow).some(layer => {
    if (/\binset\b/.test(layer)) return false
    const color = layer.match(/^(?:[a-z-]+\([^)]*\)|#[0-9a-f]+|[a-z]+)/i)?.[0] ?? ''
    const lengths = layer
      .slice(color.length)
      .trim()
      .split(/\s+/)
      .map(Number.parseFloat)
      .filter(Number.isFinite)
    const alpha = toRgba(color)?.[3] ?? 0
    if (alpha === 0 || lengths.every(length => length === 0)) return false
    // A contact shadow (at most 1px offset and 2px blur, no spread) softens
    // the border it sits under; it is part of that edge, not a second one
    // (YZ, 2026-12-13).
    const [x = 0, y = 0, blur = 0, spread = 0] = lengths
    return Math.abs(x) > 1 || Math.abs(y) > 1 || blur > 2 || spread > 0
  })
}

export function drawsBorder(style: CSSStyleDeclaration): boolean {
  return (['Top', 'Right', 'Bottom', 'Left'] as const).some(side => {
    const width = Number.parseFloat(style.getPropertyValue(`border-${side.toLowerCase()}-width`))
    const kind = style.getPropertyValue(`border-${side.toLowerCase()}-style`)
    const alpha = toRgba(style.getPropertyValue(`border-${side.toLowerCase()}-color`))?.[3] ?? 0
    return width > 0 && kind !== 'none' && kind !== 'hidden' && alpha > 0
  })
}

/** The edges a surface draws, in a fixed order. */
export function edgesOf(element: Element): ('border' | 'fill' | 'shadow')[] {
  const style = getComputedStyle(element)
  const edges: ('border' | 'fill' | 'shadow')[] = []
  if (drawsBorder(style)) edges.push('border')
  if (!floats(element, style)) {
    const fill = toRgba(style.backgroundColor)
    const host = hostColor(element)
    const image = !paintsOnlyMaterialImages(element, style.backgroundImage)
    // A surface's own material (panel, overlay, and the gloss or texture a
    // theme lays over them) is what it is made of, not an edge drawn around it
    // (YZ, 2026-12-13); a muted or tinted fill, or any other image, is.
    if (
      image ||
      (fill &&
        fill[3] > 0 &&
        !matchesToken(element, fill, MATERIAL_TOKENS) &&
        distance(over(fill, host), host) >= FILL_EDGE)
    ) {
      edges.push('fill')
    }
    if (drawsShadow(style.boxShadow)) edges.push('shadow')
  }
  return edges
}

/**
 * A floating surface: a system popup by slot, or any element that casts the
 * overlay elevation (`--a63-overlay-shadow`, the shadow every system popup,
 * menu, palette and flyout casts). The shadow, not the fill colour, is what
 * says an element floats: some looks paint the overlay and the panel alike.
 */
export function floats(element: Element, style = getComputedStyle(element)): boolean {
  if (element.matches(FLOATING_SELECTOR)) return true
  if (style.boxShadow === 'none') return false
  const probe = element.ownerDocument.createElement('span')
  probe.style.cssText =
    'position: absolute; visibility: hidden; box-shadow: var(--a63-overlay-inner-shadow, none), var(--a63-overlay-shadow)'
  element.append(probe)
  const overlay = getComputedStyle(probe).boxShadow
  probe.remove()
  return overlay !== 'none' && style.boxShadow === overlay
}

// ---------------------------------------------------------------------------
// Surfaces

function isShown(element: Element) {
  const rect = element.getBoundingClientRect()
  if (rect.width < 24 || rect.height < 24) return false
  const style = getComputedStyle(element)
  return style.visibility === 'visible' && style.display !== 'contents'
}

/** A consumer's own element painted with a public surface token. */
function paintedAsSurface(element: Element): boolean {
  const style = getComputedStyle(element)
  const fill = toRgba(style.backgroundColor)
  if (!fill || fill[3] === 0) return false
  return matchesToken(element, fill, SURFACE_TOKENS)
}

/** Every surface under `root`: the system's, by slot, and any element painted with a surface token. */
export function findSurfaces(root: ParentNode): Element[] {
  const surfaces: Element[] = []
  for (const element of root.querySelectorAll('*')) {
    if (element.closest('[data-craft-pointer-rest]')) continue
    if (element.matches(SURFACE_SELECTOR)) {
      if (isShown(element)) surfaces.push(element)
      continue
    }
    // Any other part of a system component (an input's control, a sidebar
    // gap, a table row) is that component's own drawing, not a surface; nor
    // is a control painted with a surface colour.
    if (element.hasAttribute('data-slot')) continue
    if (element.closest(CONTROL_SELECTOR)) continue
    if (isShown(element) && paintedAsSurface(element)) surfaces.push(element)
  }
  return surfaces
}

/** `div[slot=card] "Title"`: tag, slot, and the start of its text, for a stable baseline key. */
export function describeSurface(element: Element): string {
  const tag = element.tagName.toLowerCase()
  const slot = element.getAttribute('data-slot')
  const label = element.getAttribute('aria-label') ?? element.textContent ?? ''
  const text = label.replace(/\s+/g, ' ').trim()
  const short = text.length > 40 ? `${text.slice(0, 39)}…` : text
  return `${tag}${slot ? `[slot=${slot}]` : ''} ${short ? JSON.stringify(short) : '(empty)'}`
}

/**
 * `one-boundary`: a surface over the budget draws more than one of a border,
 * a fill that stands out from its host, and an outer shadow.
 * `nested-outline`: a bordered surface whose nearest surface ancestor is
 * bordered too.
 */
export function checkBoundaries(root: ParentNode): BoundaryViolation[] {
  const violations: BoundaryViolation[] = []
  const surfaces = findSurfaces(root)
  const bordered = new Set<Element>()
  for (const surface of surfaces) {
    const edges = edgesOf(surface)
    if (edges.includes('border')) bordered.add(surface)
    if (edges.length > BOUNDARY_BUDGET) {
      violations.push({
        rule: 'one-boundary',
        element: describeSurface(surface),
        detail: `draws ${edges.join(', ')}; a surface draws one edge`,
      })
    }
  }
  for (const surface of bordered) {
    const parent = surfaces.find(
      other =>
        other !== surface &&
        other.contains(surface) &&
        !surfaces.some(
          between =>
            between !== other &&
            between !== surface &&
            other.contains(between) &&
            between.contains(surface)
        )
    )
    if (parent && bordered.has(parent)) {
      violations.push({
        rule: 'nested-outline',
        element: describeSurface(surface),
        detail: `bordered inside the bordered ${describeSurface(parent)}`,
      })
    }
  }
  return violations
}
