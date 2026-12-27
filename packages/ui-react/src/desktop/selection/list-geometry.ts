type Box = Pick<DOMRect, 'bottom' | 'left' | 'right' | 'top'>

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
