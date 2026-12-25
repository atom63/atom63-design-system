/** Where the numbered pins of an anatomy figure sit, from where the parts are. Pure, in px. */

export interface PartBox {
  height: number
  left: number
  name: string
  number: number
  top: number
  width: number
}

export interface Pin {
  /** The point on the part the leader ends at. */
  anchor: { x: number; y: number }
  name: string
  number: number
  side: 'left' | 'right'
  y: number
}

export const PIN_SIZE = 20
const PIN_GAP = 6
const STEP = PIN_SIZE + PIN_GAP
/** Two leaders that end closer than this read as one. */
const ANCHOR_GAP = 10
/** A narrower part has one place to point at, whichever side its pin is on. */
const MIN_FLIP_WIDTH = 48

type Draft = Omit<Pin, 'y'>

/** Keeps pins in the order of their anchors, a step apart and inside the stage. */
function spread(drafts: Draft[], height: number): Pin[] {
  const pins = [...drafts]
    .sort((a, b) => a.anchor.y - b.anchor.y)
    .map(draft => ({ ...draft, y: draft.anchor.y }))
  const half = PIN_SIZE / 2
  pins.forEach((pin, index) => {
    const previous = pins[index - 1]
    pin.y = Math.max(pin.y, previous ? previous.y + STEP : half)
  })
  for (let index = pins.length - 1; index >= 0; index -= 1) {
    const pin = pins[index]
    const next = pins[index + 1]
    if (pin) pin.y = Math.min(pin.y, next ? next.y - STEP : height - half)
  }
  return pins
}

type Side = Pin['side']

/** Which side each part's pin stands on, with about as many pins on each. */
function pinSides(ordered: readonly PartBox[], width: number): Map<string, Side> {
  const center = width / 2
  const sides = new Map<string, Side>()
  const count = { left: 0, right: 0 }

  // The parts that can only go one way first, then the wide ones fill the emptier side.
  for (const part of ordered) {
    const offset = part.left + part.width / 2 - center
    const wide = part.width > width * 0.4 || Math.abs(offset) < 8
    const side = wide
      ? count.left <= count.right
        ? 'left'
        : 'right'
      : offset < 0
        ? 'left'
        : 'right'
    count[side] += 1
    sides.set(part.name, side)
  }

  // A menu hangs from one side of its stage: its widest rows can be read from the other edge as well.
  for (const part of [...ordered].sort((a, b) => b.width - a.width)) {
    const [from, to]: [Side, Side] =
      count.left > count.right ? ['left', 'right'] : ['right', 'left']
    if (count[from] - count[to] <= 2 || part.width < MIN_FLIP_WIDTH) break
    if (sides.get(part.name) !== from) continue
    sides.set(part.name, to)
    count[from] -= 1
    count[to] += 1
  }
  return sides
}

export function layoutPins(parts: readonly PartBox[], stage: { height: number; width: number }) {
  const lean = (part: PartBox) => Math.abs(part.left + part.width / 2 - stage.width / 2)
  const ordered = [...parts].sort((a, b) => lean(b) - lean(a))
  const sides = pinSides(ordered, stage.width)
  const drafts: Draft[] = []
  for (const part of ordered) {
    const side = sides.get(part.name) ?? 'left'
    const x = side === 'left' ? part.left : part.left + part.width
    let y = part.top + Math.min(part.height / 2, 16)
    const taken = drafts.filter(draft => Math.abs(draft.anchor.x - x) < ANCHOR_GAP)
    const bottom = part.top + part.height - 2
    while (taken.some(draft => Math.abs(draft.anchor.y - y) < ANCHOR_GAP) && y < bottom) {
      y = Math.min(y + ANCHOR_GAP, bottom)
    }
    drafts.push({ anchor: { x, y }, name: part.name, number: part.number, side })
  }

  return [
    ...spread(
      drafts.filter(draft => draft.side === 'left'),
      stage.height
    ),
    ...spread(
      drafts.filter(draft => draft.side === 'right'),
      stage.height
    ),
  ]
}

/** Leaders stay short: the pins stand this far from the outermost part, or at the stage's edge. */
const LEADER = 56

/** Where the two columns of pins stand: the centre of a pin, from the stage's left edge. */
export function pinColumns(parts: readonly PartBox[], width: number) {
  const edge = 10 + PIN_SIZE / 2
  const left = Math.min(...parts.map(part => part.left))
  const right = Math.max(...parts.map(part => part.left + part.width))
  return {
    left: Math.max(edge, left - LEADER),
    right: Math.min(width - edge, right + LEADER),
  }
}

/** The height a stage needs for its pins, whichever way they fall. */
export function pinsHeight(count: number): number {
  return Math.ceil(count / 2) * STEP
}
