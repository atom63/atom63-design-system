/**
 * The runtime check of the composition policy `nested-radius`
 * (packages/design/policies/composition.json): a surface set close inside a
 * rounded container is no rounder than it. The surfaces are the ones
 * `one-boundary` counts (./boundaries.ts); the container is any element that
 * draws a rounded box around them, a consumer's own `div` included.
 */
import { describeSurface, drawsBorder, findSurfaces, toRgba } from './boundaries'

export interface NestedRadiusViolation {
  rule: 'nested-radius'
  element: string
  detail: string
}

/**
 * How far a surface may sit from both sides of its container and still read
 * as set into its corners: past the widest inset step (`section`, 24px) plus
 * a border. A card in the middle of a wide window is not compared with it.
 */
export const NEAR_INSET = 32

/** Sub-pixel rounding, not a rounder corner. */
const TOLERANCE = 0.5

/**
 * The largest corner an element draws, in px; `null` for a pill or a circle,
 * whose radius is larger than its short side or a share of it.
 */
export function cornerOf(element: Element): number | null {
  const style = getComputedStyle(element)
  const box = element.getBoundingClientRect()
  let largest = 0
  for (const corner of ['top-left', 'top-right', 'bottom-right', 'bottom-left']) {
    const value = style.getPropertyValue(`border-${corner}-radius`).split(' ')[0]
    if (value.endsWith('%')) return null
    largest = Math.max(largest, Number.parseFloat(value) || 0)
  }
  return largest > Math.min(box.width, box.height) ? null : largest
}

/** Whether an element's box can be seen: a border, a fill or a shadow. */
function drawsBox(element: Element) {
  const style = getComputedStyle(element)
  return (
    drawsBorder(style) ||
    (toRgba(style.backgroundColor)?.[3] ?? 0) > 0 ||
    style.backgroundImage !== 'none' ||
    style.boxShadow !== 'none'
  )
}

/** The nearest ancestor that draws a box. */
function containerOf(surface: Element): Element | null {
  let node = surface.parentElement
  while (node && !drawsBox(node)) node = node.parentElement
  return node
}

/** `nested-radius`: a surface rounder than the rounded container it sits close inside. */
export function checkNestedRadius(root: ParentNode): NestedRadiusViolation[] {
  const violations: NestedRadiusViolation[] = []
  for (const surface of findSurfaces(root)) {
    if (!drawsBox(surface)) continue
    const inner = cornerOf(surface)
    const container = containerOf(surface)
    const outer = container && cornerOf(container)
    // Square corners round nothing off, and a pill is a shape of its own.
    if (!inner || !container || !outer || inner <= outer + TOLERANCE) continue
    const box = surface.getBoundingClientRect()
    const around = container.getBoundingClientRect()
    if (box.left - around.left > NEAR_INSET || around.right - box.right > NEAR_INSET) continue
    violations.push({
      rule: 'nested-radius',
      element: describeSurface(surface),
      detail: `${inner}px corners inside the ${outer}px corners of ${describeSurface(container)}`,
    })
  }
  return violations
}
