/**
 * Calls `done` once the animations running on an element have ended, or at once where none run
 * (reduced motion, a stylesheet that is not loaded, a test DOM). Returns a cancel function.
 */
export function afterAnimations(element: Element | null, done: () => void): () => void {
  let live = true
  const animations = element?.getAnimations?.() ?? []
  // A cancelled animation rejects; the element has nothing left to wait for then either.
  void Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
    if (live) done()
  })
  return () => {
    live = false
  }
}
