/** The surface a container paints under its controls, as `data-a63-ground` names it. */
export type Ground = 'base' | 'muted' | 'sidebar'

/**
 * The ground a container's fill makes. A muted fill moves the control fills inside it one step
 * deeper, a page or panel fill moves them back, and a container with no fill keeps the ground
 * around it (`undefined` leaves the attribute off).
 */
export function groundOf(
  surface: 'background' | 'card' | 'muted' | 'none'
): 'base' | 'muted' | undefined {
  if (surface === 'none') return undefined
  return surface === 'muted' ? 'muted' : 'base'
}
