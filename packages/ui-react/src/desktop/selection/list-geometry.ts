export type Box = Pick<DOMRect, 'bottom' | 'left' | 'right' | 'top'>

const middle = (box: Box): number => (box.left + box.right) / 2

/**
 * The item above (`step` -1) or below (1) the one at `from`, measured from what is drawn, so rows of
 * any length work. Returns `from` in the first and the last row.
 */
export function nearestInRow(
  boxes: readonly (Box | undefined)[],
  from: number,
  step: 1 | -1
): number {
  const start = boxes[from]
  if (!start) return from
  const beyond = boxes.flatMap((box, index) => {
    if (!box) return []
    const gap = step === 1 ? box.top - start.bottom : start.top - box.bottom
    // Boxes on fractions of a pixel can overlap by one.
    return gap > -1 ? [{ box, gap, index }] : []
  })
  const nearest = beyond.reduce((least, { gap }) => Math.min(least, gap), Infinity)
  const height = start.bottom - start.top
  let best = from
  let distance = Infinity
  for (const { box, gap, index } of beyond) {
    const offset = Math.abs(middle(box) - middle(start))
    // Items of one row can differ in height, never by as much as a row.
    if (gap - nearest < height / 2 && offset < distance) {
      best = index
      distance = offset
    }
  }
  return best
}

/**
 * The item one page above (`step` -1) or below (1) the one at `from`: the last whole one in `view`,
 * and from there the last one a view further. Returns `from` in the first and the last row.
 */
export function pageAway(
  boxes: readonly (Box | undefined)[],
  from: number,
  step: 1 | -1,
  view: Pick<Box, 'bottom' | 'top'>
): number {
  const start = boxes[from]
  if (!start) return from
  // How far an edge lies in the direction of travel, so both ways read as going down.
  const near = (box: Pick<Box, 'bottom' | 'top'>): number => (step === 1 ? box.top : -box.bottom)
  const far = (box: Pick<Box, 'bottom' | 'top'>): number => (step === 1 ? box.bottom : -box.top)
  const upTo = (limit: number): { box: Box; index: number }[] =>
    boxes.flatMap((box, index) =>
      box && near(box) - far(start) > -1 && far(box) < limit + 1 ? [{ box, index }] : []
    )
  const isInView = near(start) > near(view) - 1 && far(start) < far(view) + 1
  const inView = isInView ? upTo(far(view)) : []
  const reached = inView.length > 0 ? inView : upTo(near(start) + view.bottom - view.top)
  // An item taller than the view is passed one at a time.
  if (reached.length === 0) return nearestInRow(boxes, from, step)
  const last = Math.max(...reached.map(({ box }) => near(box)))
  const row = reached.filter(({ box }) => last - near(box) < (box.bottom - box.top) / 2)
  const offset = ({ box }: { box: Box }): number => Math.abs(middle(box) - middle(start))
  return row.reduce((best, other) => (offset(other) < offset(best) ? other : best)).index
}

const pageOf = (): Element => document.scrollingElement ?? document.documentElement

/** The element that scrolls `node` along one axis: itself, one around it, or the page. */
export function scrollerOf(node: Element, axis: 'x' | 'y'): Element {
  const overflowOf = (element: Element): string =>
    getComputedStyle(element)[axis === 'x' ? 'overflowX' : 'overflowY']
  for (let at: Element | null = node; at; at = at.parentElement) {
    if (at === document.documentElement) break
    // The window takes the body's overflow over, unless the root has its own.
    if (at === document.body && overflowOf(document.documentElement) === 'visible') break
    const isLonger =
      axis === 'x' ? at.scrollWidth > at.clientWidth : at.scrollHeight > at.clientHeight
    if (isLonger && /auto|scroll/.test(overflowOf(at))) return at
  }
  return pageOf()
}

/** How many pixels of the window one of the element's own takes, inside a `scale` or a `zoom`. */
export function scaleOf(element: Element): { x: number; y: number } {
  const { height, width } = element.getBoundingClientRect()
  const { offsetHeight = 0, offsetWidth = 0 } = element as Partial<HTMLElement>
  return {
    x: width > 0 && offsetWidth > 0 ? width / offsetWidth : 1,
    y: height > 0 && offsetHeight > 0 ? height / offsetHeight : 1,
  }
}

/** The part of the window an element shows its content in, without its borders and scrollbars. */
export function viewOf(element: Element): Box {
  const { clientHeight, clientLeft, clientTop, clientWidth } = element
  if (element === pageOf()) return { bottom: clientHeight, left: 0, right: clientWidth, top: 0 }
  const box = element.getBoundingClientRect()
  const scale = scaleOf(element)
  const left = box.left + clientLeft * scale.x
  const top = box.top + clientTop * scale.y
  return {
    bottom: top + clientHeight * scale.y,
    left,
    right: left + clientWidth * scale.x,
    top,
  }
}

/**
 * The item whose name starts with what was typed, looking on from `from` and around the end. One
 * letter, or the same one again, goes to the next match. Returns -1 when no name matches.
 */
export function searchLabels(
  items: readonly { readonly label: string }[],
  text: string,
  from: number
): number {
  const letters = [...text.toLocaleLowerCase()]
  const isRepeat = letters.every(letter => letter === letters[0])
  const search = isRepeat ? (letters[0] ?? '') : letters.join('')
  const start = Math.max(from, 0) + (isRepeat ? 1 : 0)
  for (let offset = 0; offset < items.length; offset++) {
    const index = (start + offset) % items.length
    if (items[index]?.label.toLocaleLowerCase().startsWith(search)) return index
  }
  return -1
}
