/**
 * Optical polish, measured in a rendered page: the small misses that lint cannot see and that a
 * person sees at once, such as a title 4px off the edge of the text under it.
 *
 * `measureOptical` runs in the page and holds no reference outside itself, so a Playwright script
 * passes it as it is: `await page.evaluate(measureOptical, { margin: 16 })`.
 *
 * Every rule looks for a near miss, not for a value: two edges 4px apart are a mistake, two edges
 * 40px apart are a layout.
 */

/** The rules, with what each one finds. */
export const opticalRules = {
  edge: 'Content of one page starts (or ends) a few pixels off the edge the rest shares.',
  centered: 'An icon is off the middle of its button.',
  crowded: 'Buttons stand closer together, or to a line, than the space inside them suggests.',
  row: 'Controls side by side differ a little in height or in place, or rows of one menu or list in height.',
  label: 'A label is off the middle of the icon or the label beside it.',
  grid: 'A grid of centred tiles is off the middle of its page.',
  cut: 'Text is cut off by its box with no ellipsis, or runs out of the window.',
  corner: 'A part is rounder than the box close around it.',
  leading: 'The lines of a heading or a paragraph stand too close to each other.',
  placed: 'A dialog is off the middle of the app window it belongs to.',
  window:
    'Part of an app window lies on a ground of its own, or meets the next part with no line, two lines or a line in another colour.',
  foreign: 'A menu, listbox or select that is not drawn by the design system.',
}

/**
 * Measures the page. Self-contained: it is sent to the browser as text.
 *
 * - `scope`: a selector for what to measure, such as the window in front (default: the page).
 * - `margin`: the page margin in px, when it is known. Without it, the edge most lines share is
 *   the one the others are held to.
 * - `rules`: only these rules.
 * - `ignore`: a selector for parts to leave out.
 */
export function measureOptical({ scope, margin, rules, ignore } = {}) {
  /** Two edges closer than this read as one. */
  const SAME = 1.5
  /** Two edges further apart than this read as two on purpose. */
  const NEAR_MISS = 12
  /** The drawing of an icon starts a little inside its box. */
  const ICON_INSET = 3

  const found = new Map()
  const isOn = rule => !rules || rules.includes(rule)
  const nameOf = part => {
    // An icon goes by the name of its button.
    const element = part.matches('svg, img') ? (part.closest('a, button, [role]') ?? part) : part
    const text = (element.getAttribute('aria-label') || element.textContent || '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 32)
    const slot = element.closest('[data-slot]')?.dataset.slot
    return [slot ?? element.localName, text && `"${text}"`].filter(Boolean).join(' ')
  }
  const px = value => `${Math.round(value * 10) / 10}px`
  const report = (rule, element, detail, box = element.getBoundingClientRect()) => {
    if (!isOn(rule)) return
    const where = nameOf(element)
    const key = `${rule} ${where} ${detail}`
    if (!found.has(key))
      found.set(key, {
        rule,
        where,
        detail,
        box: {
          x: Math.round(box.left),
          y: Math.round(box.top),
          width: Math.round(box.right - box.left),
          height: Math.round(box.bottom - box.top),
        },
      })
  }

  // --- Reading the page ---------------------------------------------------------------------

  const known = new Map()
  const isClear = color => color === 'transparent' || /[,/]\s*0(\.0+)?%?\)$/.test(color)
  /** A shadow with no colour left, which is how Tailwind writes none. */
  const isShadowClear = shadow =>
    shadow === 'none' || (shadow.match(/[a-z]+\([^)]*\)/g) ?? []).every(color => isClear(color))
  /** The box of an element, and whether it draws one: a fill of its own, a border or a shadow. */
  const read = element => {
    if (known.has(element)) return known.get(element)
    const style = getComputedStyle(element)
    const box = element.getBoundingClientRect()
    const sides = ['top', 'right', 'bottom', 'left'].map(
      side =>
        Number.parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0 &&
        style.getPropertyValue(`border-${side}-style`) !== 'none' &&
        !isClear(style.getPropertyValue(`border-${side}-color`))
    )
    let ground = element.parentElement
    while (ground && isClear(getComputedStyle(ground).backgroundColor))
      ground = ground.parentElement
    const hasFill =
      style.backgroundImage !== 'none' ||
      (!isClear(style.backgroundColor) &&
        (!ground || getComputedStyle(ground).backgroundColor !== style.backgroundColor))
    const measured = {
      box,
      hasFill,
      sides,
      style,
      draws:
        style.display !== 'contents' &&
        (hasFill || sides.filter(Boolean).length >= 3 || !isShadowClear(style.boxShadow)),
    }
    known.set(element, measured)
    return measured
  }
  const isVisible = element =>
    element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
    // It has no box of its own, but its children do.
    (read(element).style.display === 'contents' && isVisible(element.parentElement))
  const isLeftOut = element => Boolean(ignore && element.closest(ignore))

  /** What is left of a box inside every ancestor that clips it. */
  const clip = (box, element, root) => {
    const seen = { left: box.left, top: box.top, right: box.right, bottom: box.bottom }
    for (let around = element.parentElement; around; around = around.parentElement) {
      const { style, box: edge } = read(around)
      if (style.overflowX !== 'visible') {
        seen.left = Math.max(seen.left, edge.left)
        seen.right = Math.min(seen.right, edge.right)
      }
      if (style.overflowY !== 'visible') {
        seen.top = Math.max(seen.top, edge.top)
        seen.bottom = Math.min(seen.bottom, edge.bottom)
      }
      if (around === root || style.position === 'fixed') break
    }
    return seen
  }
  const isWhole = (box, seen) =>
    box.left >= seen.left - 0.5 &&
    box.right <= seen.right + 0.5 &&
    box.top >= seen.top - 0.5 &&
    box.bottom <= seen.bottom + 0.5

  /** The lines of a text node. */
  const linesOf = text => {
    const range = document.createRange()
    range.selectNodeContents(text)
    const lines = []
    for (const rect of range.getClientRects()) {
      const last = lines.at(-1)
      if (rect.width < 1) continue
      if (last && Math.abs(last.top - rect.top) < 2) {
        last.left = Math.min(last.left, rect.left)
        last.right = Math.max(last.right, rect.right)
      } else {
        lines.push({ left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom })
      }
    }
    return lines
  }
  const PICTURE = 'svg, img, video, canvas, picture, iframe'

  /** False for what a list has scrolled away: it has a box, but no one sees it. */
  const isInSight = (element, root) => {
    const seen = clip(read(element).box, element, root)
    return seen.right - seen.left > 1 && seen.bottom - seen.top > 1
  }

  /** The ink under an element: each line of text and each picture or icon. */
  const inkIn = root => {
    const ink = []
    const walk = element => {
      if (!isVisible(element) || isLeftOut(element)) return
      if (element.matches(PICTURE)) {
        const { box } = read(element)
        if (box.width >= 4 && box.height >= 4)
          ink.push({ element, box, isIcon: element.localName === 'svg' && box.width <= 32 })
        return
      }
      for (const child of element.childNodes) {
        if (child.nodeType === Node.ELEMENT_NODE) walk(child)
        else if (child.nodeType === Node.TEXT_NODE && child.data.trim()) {
          // Text for screen readers only.
          const { box } = read(element)
          if (read(element).style.display !== 'contents' && (box.width <= 1 || box.height <= 1))
            continue
          const lines = linesOf(child)
          for (const line of lines)
            ink.push({ element, box: line, isText: true, isOnly: lines.length === 1 })
        }
      }
    }
    walk(root)
    return ink
  }

  const roots = scope ? [...document.querySelectorAll(scope)].filter(isVisible) : [document.body]
  const middle = (box, axis) =>
    axis === 'x' ? (box.left + box.right) / 2 : (box.top + box.bottom) / 2
  const overlap = (a, b) => Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
  const isBeside = (a, b) => overlap(a, b) > Math.min(a.bottom - a.top, b.bottom - b.top) / 2

  // --- edge ---------------------------------------------------------------------------------

  /**
   * What stands on a page: each surface that has room at both sides, or the ink where there is
   * none. A surface as wide as the page is ground, so what is on it counts instead.
   */
  const LAYER = '[role="dialog"], [role="alertdialog"], [role="menu"]'
  /** Drawn over the page, not on it, so it keeps edges of its own. */
  const isLayer = (element, page) => {
    if (element.matches(LAYER)) return true
    const { box, draws, style } = read(element)
    // A bar across the page, such as a header that stays, is part of the page.
    const isWide = box.right - box.left > (page.right - page.left) * 0.95
    if (isWide && (draws || element.matches('header, nav, footer'))) return false
    const { position } = style
    return (
      position === 'fixed' || (position === 'absolute' && element.offsetParent === document.body)
    )
  }

  const blocksIn = (root, page) => {
    const blocks = []
    const add = (element, box, more = {}) => {
      const seen = clip(box, element, root)
      if (seen.right - seen.left < 2 || seen.bottom - seen.top < 2) return
      blocks.push({ element, box, isWhole: isWhole(box, seen), ...more })
    }
    const walk = element => {
      if (!isVisible(element) || isLeftOut(element)) return
      if (isLayer(element, page)) return
      const { box, draws } = read(element)
      if (element.matches(PICTURE)) {
        if (box.width >= 4 && box.height >= 4)
          add(element, box, {
            isIcon: element.localName === 'svg' && box.width <= 32,
            isPicture: box.width > 48,
          })
        return
      }
      const isEmpty = !element.textContent.trim() && !element.querySelector(PICTURE)
      // Decoration: nothing in it to read or to press.
      if (isEmpty && element.closest('[aria-hidden="true"]')) return
      if (draws && box.width >= 6 && box.height >= 6) {
        const hasRoom = box.left > page.left + 2 && box.right < page.right - 2
        if (hasRoom) {
          const picture = element.textContent.trim() ? null : element.querySelector(PICTURE)
          add(element, box, { isPicture: Boolean(picture) && read(picture).box.width > 48 })
          // A part that sticks out of it at a side, such as the thumb of a slider at its end.
          for (const part of element.querySelectorAll('*')) {
            const { box: own, draws: isDrawn } = read(part)
            const out = Math.max(box.left - own.left, own.right - box.right)
            if (isDrawn && out > SAME && own.width < box.width / 2 && isVisible(part))
              add(part, own)
          }
          return
        }
        // A scrollbar or a line along the edge.
        if (box.width <= 16 && box.height > box.width * 4) return
        // A panel along one side is a page of its own; it only stands in the way here.
        if (box.width < (page.right - page.left) * 0.9) return add(element, box, { isPanel: true })
      }
      for (const child of element.childNodes) {
        if (child.nodeType === Node.ELEMENT_NODE) walk(child)
        else if (child.nodeType === Node.TEXT_NODE && child.data.trim()) {
          if (read(element).style.display !== 'contents' && (box.width <= 1 || box.height <= 1))
            continue
          for (const line of linesOf(child)) add(element, line, { isText: true })
        }
      }
    }
    for (const child of root.children) walk(child)
    return blocks
  }

  const ROW = 'button, a, li, [role]'
  /** Narrower than the column that centres its items, such as the name under a tile. */
  const isCentredItem = element => {
    const around = element.parentElement
    if (!around) return false
    const { box, style } = read(around)
    const isCentring =
      (/flex/.test(style.display) &&
        style.flexDirection.startsWith('column') &&
        style.alignItems === 'center') ||
      (/grid/.test(style.display) && style.justifyItems === 'center')
    const own = read(element).box
    return isCentring && own.right - own.left < box.right - box.left - 2 * SAME
  }
  /** Centred in the page, in its own cell or by its text: its edge follows its width. */
  const isCentred = ({ element, box, isText }, page) => {
    // What fills its cell is as centred as it is aligned, so its edge counts.
    const isMiddleOf = cell =>
      Math.abs(middle(box, 'x') - middle(cell, 'x')) <= 2 &&
      box.right - box.left < (cell.right - cell.left) * 0.75
    if (isMiddleOf(page)) return true
    for (let around = element; around && around !== document.body; around = around.parentElement) {
      if (isText && read(around).style.textAlign === 'center') return true
      if (isText && isCentredItem(around)) return true
      // The hit area of a lone icon is not seen, so it is no cell to stand in the middle of.
      if (around.matches(ROW) && !around.textContent.trim() && !read(around).draws) continue
      if (around !== element && isMiddleOf(read(around).box)) return true
    }
    return false
  }

  /** A row whose own plate stands out of the page's edge, with what is in it on the edge. */
  const isOutdented = (element, distance, target) => {
    if (!element.matches(ROW)) return false
    const inside = [
      ...inkIn(element).map(one => ({ box: one.box, inset: one.isIcon ? ICON_INSET : 0 })),
      ...[...element.querySelectorAll('*')]
        .filter(part => isVisible(part) && read(part).draws)
        .map(part => ({ box: read(part).box, inset: 0 })),
    ]
    return inside.some(({ box, inset }) => {
      const off = distance(box) - target
      return (
        off >= -SAME - inset &&
        off <= SAME &&
        distance(box) === Math.min(...inside.map(one => distance(one.box)))
      )
    })
  }
  /** In a list inside a list, or in a row that stands on the edge itself. */
  const isIndented = (element, distance, target) => {
    if (element.closest('ul ul, ol ul, ul ol, ol ol, [role="group"] [role="group"]')) return true
    const row = element.parentElement?.closest(ROW)
    // The hit area of a lone icon is not seen, so the icon itself keeps the edge.
    return Boolean(row?.textContent.trim()) && Math.abs(distance(read(row).box) - target) <= SAME
  }
  const checkEdges = (root, page) => {
    const rows = [...root.querySelectorAll(ROW)].filter(row => isVisible(row) && !isLeftOut(row))
    const blocks = blocksIn(root, page)
    if (blocks.length > 600) return
    for (const side of ['left', 'right']) {
      const isStart = side === 'left'
      const distance = box => (isStart ? box.left - page.left : page.right - box.right)
      const edges = blocks.filter(block => {
        if (block.isPanel || !block.isWhole) return false
        // Lines of text end where their words do.
        if (!isStart && block.isText) return false
        // A surface that touches the edge of the page fills it.
        if (distance(block.box) < (block.isText ? -1 : 1) || isCentred(block, page)) return false
        return !blocks.some(
          other =>
            other !== block &&
            isBeside(other.box, block.box) &&
            distance(other.box) < distance(block.box) - 0.5 &&
            // One drawn over the other (a thumb on its track) is one thing.
            (isStart
              ? other.box.right <= block.box.left + 1
              : other.box.left >= block.box.right - 1)
        )
      })
      const steps = new Map()
      for (const { box } of edges) {
        const step = Math.round(distance(box))
        steps.set(step, (steps.get(step) ?? 0) + 1)
      }
      const [shared] = [...steps].sort((a, b) => b[1] - a[1] || a[0] - b[0])
      const target = margin ?? shared?.[0]
      if (target === undefined || (margin === undefined && shared[1] < 3)) continue
      for (const block of edges) {
        const off = distance(block.box) - target
        if (Math.abs(off) <= SAME || Math.abs(off) > NEAR_MISS) continue
        // A picture inset less than the words around it, and what a list or a row indents, is a choice.
        if (block.isPicture || (off > 0 && isIndented(block.element, distance, target))) continue
        if (block.isIcon && off < 0 && off >= -ICON_INSET - SAME) continue
        // The plate of a row reaches past its words, so that the words keep the edge.
        if (off < 0 && isOutdented(block.element, distance, target)) continue
        // A field over such rows, in a sidebar, lines up with their plates.
        if (
          off < 0 &&
          margin === undefined &&
          rows.filter(
            row =>
              Math.abs(distance(read(row).box) - distance(block.box)) <= SAME &&
              isOutdented(row, distance, target)
          ).length > 1
        )
          continue
        // A column of words that share their other edge, such as the numbers of an axis.
        if (
          block.isText &&
          blocks.some(
            other =>
              other.isText &&
              Math.abs(other.box.right - block.box.right) < 1 &&
              Math.abs(other.box.left - block.box.left) > 1
          )
        )
          continue
        if (margin === undefined && steps.get(Math.round(distance(block.box))) * 2 > shared[1])
          continue
        report(
          'edge',
          block.element,
          `${isStart ? 'starts' : 'ends'} ${px(distance(block.box))} in, the page ${px(target)}`,
          block.box
        )
      }
    }
  }

  // --- Buttons ------------------------------------------------------------------------------

  const CONTROL = 'button, a[href], [role="button"], [role="tab"], [role="radio"]'
  /** Buttons with one icon and no words, each with the plate it stands on. */
  const iconButtonsIn = root =>
    [...root.querySelectorAll(CONTROL)].flatMap(button => {
      if (!isVisible(button) || isLeftOut(button) || !isInSight(button, root)) return []
      const ink = inkIn(button)
      if (ink.length !== 1 || !ink[0].isIcon) return []
      const { box } = read(button)
      const icon = ink[0].box
      if (box.width > 64 || box.height > 64) return []
      let plate = button
      for (let step = 0; plate && !read(plate).draws && step < 6; step += 1)
        plate = plate.parentElement
      const isPlate =
        plate && read(plate).draws && read(plate).box.height <= Math.max(box.height * 1.4, 24)
      return [{ button, box, icon, plate: isPlate ? plate : undefined }]
    })

  const checkButtons = root => {
    const buttons = iconButtonsIn(root)
    for (const { button, box, icon } of buttons) {
      const across = middle(icon, 'x') - middle(box, 'x')
      const down = middle(icon, 'y') - middle(box, 'y')
      if (Math.max(Math.abs(across), Math.abs(down)) > 1)
        report('centered', button, `icon is ${px(across)} across and ${px(down)} down off centre`)
    }
    const plates = new Map()
    for (const { plate, icon } of buttons) {
      if (!plate || plates.has(plate)) continue
      const { box } = read(plate)
      plates.set(plate, { plate, box, inside: (box.height - icon.height) / 2 })
    }
    const list = [...plates.values()]
    if (list.length === 0) return
    // Lines that divide a page, not the sides of a box.
    const lines = [...root.querySelectorAll('*')].flatMap(element => {
      const { sides, box } = read(element)
      if (sides[1] || sides[3] || sides[0] === sides[2] || !isVisible(element)) return []
      return [{ left: box.left, right: box.right, y: sides[0] ? box.top : box.bottom }]
    })
    for (const one of list) {
      if (one.inside < 8) continue
      const next = list
        .filter(other => other.box.left >= one.box.right && isBeside(one.box, other.box))
        .sort((a, b) => a.box.left - b.box.left)[0]
      const gap = next ? next.box.left - one.box.right : 0
      if (gap > 1 && gap < one.inside * 0.7)
        report(
          'crowded',
          one.plate,
          `${px(gap)} to the next button, ${px(one.inside)} inside it`,
          one.box
        )
      const under = lines
        .filter(
          line => line.y >= one.box.bottom && line.left < one.box.left && line.right > one.box.right
        )
        .map(line => line.y - one.box.bottom)
      const below = Math.min(...under)
      if (below > 0 && below < one.inside * 0.5)
        report(
          'crowded',
          one.plate,
          `${px(below)} to the line under it, ${px(one.inside)} inside it`,
          one.box
        )
    }
  }

  /** Buttons with words on a plate of their own. */
  const checkTextButtons = root => {
    const buttons = [...root.querySelectorAll('button:not([role]), [role="button"]')]
      .filter(
        button =>
          isVisible(button) && !isLeftOut(button) && isInSight(button, root) && read(button).draws
      )
      .map(button => ({ button, box: read(button).box, ink: inkIn(button) }))
      .filter(({ box, ink }) => box.height <= 64 && ink.some(one => one.isText))
    for (const { button, box, ink } of buttons) {
      const [word] = ink
      if (ink.length === 1 && word.isOnly) {
        const { style } = read(button)
        const isCentredAcross =
          style.justifyContent === 'center' ||
          (style.textAlign === 'center' && !/flex|grid/.test(style.display))
        const across = isCentredAcross ? middle(word.box, 'x') - middle(box, 'x') : 0
        const down = middle(word.box, 'y') - middle(box, 'y')
        if (Math.max(Math.abs(across), Math.abs(down)) > 2)
          report(
            'centered',
            button,
            `label is ${px(across)} across and ${px(down)} down off centre`
          )
      }
      const next = buttons
        .filter(other => other.box.left >= box.right && isBeside(box, other.box))
        .sort((a, b) => a.box.left - b.box.left)[0]
      const gap = next ? next.box.left - box.right : 0
      // Buttons that touch are one group.
      if (gap > 1 && gap < 4) report('crowded', button, `${px(gap)} to the next button`)
    }
  }

  // --- row ----------------------------------------------------------------------------------

  const checkRows = root => {
    const controls = [...root.querySelectorAll(`${CONTROL}, input, select, [role="combobox"]`)]
      .filter(
        element =>
          isVisible(element) &&
          !isLeftOut(element) &&
          read(element).draws &&
          read(element).box.height >= 20 &&
          read(element).box.height <= 64
      )
      .map(element => ({ element, box: read(element).box }))
    for (const one of controls) {
      const next = controls
        .filter(other => other.box.left >= one.box.right - 1 && isBeside(one.box, other.box))
        .sort((a, b) => a.box.left - b.box.left)[0]
      if (!next || next.box.left - one.box.right > 24) continue
      const taller = Math.abs(next.box.height - one.box.height)
      const lower = Math.abs(middle(next.box, 'y') - middle(one.box, 'y'))
      if (taller > 1 && taller <= 6)
        report(
          'row',
          next.element,
          `is ${px(next.box.height)} tall beside one of ${px(one.box.height)}`
        )
      else if (lower > 1 && lower <= 6)
        report('row', next.element, `stands ${px(lower)} off the control beside it`)
    }
    for (const menu of root.querySelectorAll(
      '[role="menu"], [role="listbox"], ul, ol, [role="list"]'
    )) {
      if (!isVisible(menu) || isLeftOut(menu)) continue
      const isMenu = menu.matches('[role="menu"], [role="listbox"]')
      const rows = [
        ...menu.querySelectorAll(
          isMenu
            ? '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="option"]'
            : ':scope > li, :scope > [role="listitem"]'
        ),
      ].filter(row => isVisible(row) && inkIn(row).filter(ink => ink.isText).length === 1)
      const heights = new Map()
      for (const row of rows) {
        const height = Math.round(read(row).box.height)
        heights.set(height, [...(heights.get(height) ?? []), row])
      }
      const [usual, ...others] = [...heights].sort((a, b) => b[1].length - a[1].length)
      for (const [height, [row]] of others)
        if (Math.abs(height - usual[0]) > 1 && (isMenu || Math.abs(height - usual[0]) <= 6))
          report(
            'row',
            row,
            `is ${height}px tall in a ${isMenu ? 'menu' : 'list'} of ${usual[0]}px rows`
          )
    }
  }

  // --- label --------------------------------------------------------------------------------

  /** The nearest box around both is a row, not the page they happen to share. */
  const isInRow = (element, other) => {
    let around = element
    while (around && !around.contains(other.element)) around = around.parentElement
    if (!around) return false
    const { box } = read(around)
    return box.bottom - box.top <= Math.max((other.box.bottom - other.box.top) * 3, 64)
  }

  const checkLabels = ink => {
    for (const one of ink) {
      const { box } = one
      if (!(one.isIcon || (one.isText && one.isOnly))) continue
      // The words after it. An icon can also follow its words.
      const gapTo = other => Math.max(other.box.left - box.right, box.left - other.box.right)
      const next = ink
        .filter(
          other =>
            other !== one &&
            other.isText &&
            other.isOnly &&
            (one.isIcon || other.box.left >= box.right) &&
            gapTo(other) >= 0 &&
            gapTo(other) <= 16 &&
            isBeside(box, other.box) &&
            isInRow(one.element, other)
        )
        .sort((a, b) => gapTo(a) - gapTo(b))[0]
      if (!next) continue
      // Words of one sentence share a baseline, whatever their size.
      if (one.isText && read(one.element).style.fontSize !== read(next.element).style.fontSize)
        continue
      // An icon beside a paragraph or a stack of labels belongs to its first line, or to all.
      const stack = ink.filter(
        other => other.isText && Math.abs(other.box.left - next.box.left) < 2 && other !== next
      )
      const near = other =>
        Math.min(
          Math.abs(other.box.top - next.box.bottom),
          Math.abs(next.box.top - other.box.bottom)
        ) < 10
      if (stack.some(near)) continue
      const off = middle(next.box, 'y') - middle(box, 'y')
      if (Math.abs(off) > SAME + 0.5 && Math.abs(off) <= 6)
        report(
          'label',
          next.element,
          `stands ${px(Math.abs(off))} ${off > 0 ? 'below' : 'above'} the middle of the ${one.isIcon ? 'icon' : 'label'} beside it`,
          next.box
        )
    }
  }

  // --- grid ---------------------------------------------------------------------------------

  const checkGrids = (root, page) => {
    for (const grid of root.querySelectorAll('*')) {
      if (grid.children.length < 4 || grid.closest('svg') || !isVisible(grid)) continue
      const cells = [...grid.children].filter(isVisible).map(cell => read(cell))
      if (cells.length < 4 || cells.some(cell => cell.draws || cell.box.width < 24)) continue
      const width = cells[0].box.width
      if (cells.some(cell => Math.abs(cell.box.width - width) > 1)) continue
      const row = cells.filter(cell => Math.abs(cell.box.top - cells[0].box.top) < 2)
      // One row, or one column, is a list.
      if (row.length < 2 || row.length === cells.length) continue
      const { box } = read(grid)
      if (box.left - page.left > 40 || page.right - box.right > 40) continue
      if (!isTile(grid.children[0])) continue
      const before = row[0].box.left - page.left
      const after = page.right - row.at(-1).box.right
      if (Math.abs(before - after) > 4)
        report('grid', grid, `has ${px(before)} before it and ${px(after)} after it`)
    }
  }
  /** What stands in the middle of its cell. */
  const isTile = cell => {
    const { box } = read(cell)
    const ink = inkIn(cell)
    return ink.length > 0 && ink.every(one => Math.abs(middle(one.box, 'x') - middle(box, 'x')) < 3)
  }

  // --- cut ----------------------------------------------------------------------------------

  /** The nearest box that clips this line from above or below hides it, and does not scroll. */
  const isCutDown = (element, line) => {
    for (let around = element; around; around = around.parentElement) {
      const { style, box } = read(around)
      if (
        style.overflowY === 'visible' ||
        (box.top <= line.top + 1 && box.bottom >= line.bottom - 1)
      )
        continue
      return (
        !/auto|scroll/.test(style.overflowY) && box.height > 1 && style.webkitLineClamp === 'none'
      )
    }
    return false
  }
  const checkCuts = ink => {
    const width = document.documentElement.clientWidth
    for (const { element, box, isText } of ink) {
      if (!isText) continue
      // The element of a line can clip it too.
      const seen = clip(box, { parentElement: element })
      // Out of sight, such as in a panel that is closed.
      if (seen.bottom - seen.top < (box.bottom - box.top) / 3) continue
      const down = box.bottom - box.top - (seen.bottom - seen.top)
      // A line box is taller than its letters. Under a scroller's edge it is only scrolled.
      if (down > 4 && isCutDown(element, box))
        report('cut', element, `${px(down)} of its height is cut off`, box)
      let isScrolled = false
      for (let around = element; around; around = around.parentElement) {
        const { style, box: edge } = read(around)
        if (style.overflowX === 'visible') continue
        if (style.textOverflow === 'ellipsis' || style.webkitLineClamp !== 'none') {
          isScrolled = true
          break
        }
        const across = Math.max(edge.left - box.left, box.right - edge.right)
        // All of it is out of sight: a page that has slid away, not a word cut in two.
        if (across >= box.right - box.left - 1) {
          isScrolled = true
          break
        }
        if (/auto|scroll/.test(style.overflowX) || around.scrollWidth > around.clientWidth + 1) {
          if (across <= 1) continue
          // What scrolls sideways shows a part on purpose.
          if (/auto|scroll/.test(style.overflowX)) {
            isScrolled = true
            break
          }
        }
        if (across > 1 && edge.width > 1) {
          report('cut', element, `${px(across)} of the text is cut off`, box)
          isScrolled = true
          break
        }
      }
      if (!isScrolled && box.bottom > 0 && box.top < innerHeight) {
        const out = Math.max(-box.left, box.right - width)
        if (out > 1 && out < box.right - box.left)
          report('cut', element, `runs ${px(out)} out of the window`, box)
      }
    }
  }

  // --- corner -------------------------------------------------------------------------------

  const CORNERS = [
    ['top', 'left'],
    ['top', 'right'],
    ['bottom', 'right'],
    ['bottom', 'left'],
  ]
  const cornersOf = element => {
    const { style, box } = read(element)
    const width = element.offsetWidth || box.width
    const height = element.offsetHeight || box.height
    const short = Math.min(width, height)
    const radii = CORNERS.map(([y, x]) => {
      const value = style.getPropertyValue(`border-${y}-${x}-radius`).split(' ')[0]
      return (Number.parseFloat(value) || 0) * (value.endsWith('%') ? short / 100 : 1)
    })
    return {
      isPill: Math.max(...radii) >= short / 2 - 0.6,
      radii,
      scale: box.width / (width || 1) || 1,
    }
  }
  /** A fill the ground shares still shows its corner through a border or a shadow around it. */
  const hasShape = element => {
    const { draws, sides, style } = read(element)
    return draws || sides.some(Boolean) || !isClear(style.backgroundColor)
  }
  const checkCorners = root => {
    for (const part of root.querySelectorAll('*')) {
      if (part.closest('svg') || !isVisible(part) || isLeftOut(part)) continue
      const { box } = read(part)
      if (box.width < 6 || box.height < 6 || !hasShape(part)) continue
      const inner = cornersOf(part)
      // A pill or a circle is a shape of its own.
      if (inner.isPill) continue
      let around = part.parentElement
      while (around && around !== root && !hasShape(around)) around = around.parentElement
      if (!around || around === root) continue
      const outer = { ...cornersOf(around), box: read(around).box }
      CORNERS.forEach(([y, x], index) => {
        const across =
          (x === 'left' ? box.left - outer.box.left : outer.box.right - box.right) / outer.scale
        const down =
          (y === 'top' ? box.top - outer.box.top : outer.box.bottom - box.bottom) / outer.scale
        const isNear = Math.min(across, down) > -0.6 && Math.max(across, down) <= 24
        if (isNear && outer.radii[index] >= 1 && inner.radii[index] > outer.radii[index] + 0.6)
          report(
            'corner',
            part,
            `${px(inner.radii[index])} inside the ${px(outer.radii[index])} of ${nameOf(around).split(' ')[0]}`
          )
      })
    }
  }

  // --- leading ------------------------------------------------------------------------------

  const checkLeading = root => {
    for (const element of root.querySelectorAll('*')) {
      if (element.closest('svg') || !isVisible(element) || isLeftOut(element)) continue
      const text = [...element.childNodes].find(
        node => node.nodeType === Node.TEXT_NODE && node.data.trim()
      )
      if (!text) continue
      const size = Number.parseFloat(read(element).style.fontSize)
      // Large display type is set tight on purpose.
      if (size > 28) continue
      const [first, second] = linesOf(text)
      if (!first || !second) continue
      const step = second.top - first.top
      if (step > 0 && step < size * 1.12)
        report('leading', element, `${px(step)} from line to line, for ${px(size)} type`)
    }
  }

  // --- placed -------------------------------------------------------------------------------

  const WINDOW = '[data-window-frame], [data-slot="window"]'
  /** A dialog that stops the work under it, not a popover, a sheet or a tip beside its target. */
  const isModal = dialog =>
    dialog.matches('[role="alertdialog"]') || /(^|-)dialog-popup$/.test(dialog.dataset.slot ?? '')
  const checkPlaced = root => {
    const order = element => Number(read(element).style.zIndex) || 0
    for (const dialog of root.querySelectorAll('[role="dialog"], [role="alertdialog"]')) {
      if (dialog.matches(WINDOW) || !isModal(dialog) || !isVisible(dialog) || isLeftOut(dialog))
        continue
      const { box } = read(dialog)
      // The window it is drawn in, or the front one under it.
      const [under] = [...document.querySelectorAll(WINDOW)]
        .filter(isVisible)
        .filter(({ dataset }) => dataset.inactive === undefined)
        .filter(one => {
          const { box: frame } = read(one)
          return (
            one.contains(dialog) ||
            (overlap(box, frame) > 0 && box.right > frame.left && box.left < frame.right)
          )
        })
        .sort((a, b) => b.contains(dialog) - a.contains(dialog) || order(b) - order(a))
      if (!under) continue
      const off = middle(box, 'x') - middle(read(under).box, 'x')
      if (Math.abs(off) > 4)
        report(
          'placed',
          dialog,
          `stands ${px(Math.abs(off))} ${off > 0 ? 'right' : 'left'} of the middle of its window`
        )
    }
  }

  // --- window -------------------------------------------------------------------------------

  const PARTS = '.a63-Window-title-bar, .a63-Window-menu-bar, .a63-Window-sidebar, .a63-Window-body'
  /** What lies in a pane, and may look as it likes: rows, controls, scrollbars, menus and dialogs. */
  const CONTENT = `${CONTROL}, ${LAYER}, ${PICTURE}, li, tr, th, td, input, textarea, [role="option"], [role="row"], [role="gridcell"], [role="treeitem"], [role="listitem"], [role="scrollbar"], [data-slot$="scrollbar"]`
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  /** One colour reads the same however it is written. */
  const paintOf = color => {
    canvas.clearRect(0, 0, 1, 1)
    canvas.fillStyle = color
    canvas.fillRect(0, 0, 1, 1)
    return [...canvas.getImageData(0, 0, 1, 1).data]
  }
  const isSamePaint = (a, b) => a.every((value, index) => Math.abs(value - b[index]) <= 2)

  /**
   * A window has two grounds and one line. A pane is what reaches from one side of a part to the
   * other: it lies on one of the grounds, and one line stands where two grounds meet.
   */
  const checkWindow = frame => {
    // A page that has slid to the side on a phone is there, and no one sees it.
    const isOnScreen = element => {
      const { left, right } = clip(read(element).box, element, document.documentElement)
      return Math.min(right, innerWidth) - Math.max(left, 0) > 0
    }
    const probe = frame.appendChild(document.createElement('i'))
    const resolve = token => {
      probe.style.color = `var(${token})`
      return paintOf(getComputedStyle(probe).color)
    }
    const content = resolve('--a63-surface-document')
    const around = resolve('--a63-surface-sidebar')
    const hairline = resolve('--a63-border-subtle')
    probe.remove()

    const lines = []
    const panes = []
    for (const part of frame.querySelectorAll(PARTS)) {
      // A window drawn in a window is checked by itself.
      if (part.closest('.a63-Window') !== frame || !isVisible(part)) continue
      const { box: whole } = read(part)
      for (const element of [part, ...part.querySelectorAll('*')]) {
        if (isLeftOut(element) || !isVisible(element) || !isOnScreen(element)) continue
        if (element !== part && element.closest(CONTENT) && part.contains(element.closest(CONTENT)))
          continue
        const { box, sides, style } = read(element)
        const isAcross = box.left <= whole.left + 2 && box.right >= whole.right - 2
        const isDown = box.top <= whole.top + 2 && box.bottom >= whole.bottom - 2
        if (!isAcross && !isDown) continue
        const width = box.right - box.left
        const height = box.bottom - box.top
        const fill = isClear(style.backgroundColor) ? undefined : paintOf(style.backgroundColor)
        if (Math.min(width, height) <= 2) {
          if (fill && Math.max(width, height) > 24)
            lines.push({
              element,
              isLevel: width > height,
              at: width > height ? box.top : box.left,
              from: width > height ? box.left : box.top,
              to: width > height ? box.right : box.bottom,
              paint: fill,
            })
          continue
        }
        // All four sides are a box, such as a frame around the content.
        if (sides.some(one => !one))
          ['top', 'right', 'bottom', 'left'].forEach((side, index) => {
            const isLevel = index % 2 === 0
            if (!sides[index] || !(isLevel ? isAcross : isDown)) return
            lines.push({
              element,
              isLevel,
              at: side === 'top' || side === 'left' ? box[side] : box[side] - 1,
              from: isLevel ? box.left : box.top,
              to: isLevel ? box.right : box.bottom,
              paint: paintOf(style.getPropertyValue(`border-${side}-color`)),
            })
          })
        if (fill) panes.push({ element, part, box, fill, isAcross, isDown, whole })
      }
    }

    for (const { element, paint } of lines)
      if (!isSamePaint(paint, hairline))
        report('window', element, 'draws a line that is not --a63-border-subtle')
    lines.forEach((line, index) => {
      const twin = lines
        .slice(index + 1)
        .find(
          other =>
            other.isLevel === line.isLevel &&
            Math.abs(other.at - line.at) <= 3 &&
            Math.min(other.to, line.to) - Math.max(other.from, line.from) > 24
        )
      if (twin) report('window', twin.element, 'draws a second line where a part already has one')
    })
    for (const { element, part, box, fill, isAcross, isDown, whole } of panes) {
      // A theme may fill the bar itself with a colour.
      if (element === part && part.matches('.a63-Window-title-bar')) continue
      if (!isSamePaint(fill, content) && !isSamePaint(fill, around)) {
        report('window', element, 'lies on a ground that is not the content’s or the sidebar’s')
        continue
      }
      if (element === part || (isAcross && isDown)) continue
      let under = element.parentElement
      while (under !== frame && isClear(read(under).style.backgroundColor))
        under = under.parentElement
      if (isSamePaint(fill, paintOf(read(under).style.backgroundColor))) continue
      const ends = isAcross
        ? [
            [box.top, whole.top],
            [box.bottom, whole.bottom],
          ]
        : [
            [box.left, whole.left],
            [box.right, whole.right],
          ]
      for (const [end, edge] of ends)
        if (
          Math.abs(end - edge) > 2 &&
          !lines.some(line => line.isLevel === isAcross && Math.abs(line.at - end) <= 2)
        )
          report('window', element, 'meets another ground with no line between them')
    }
  }
  const checkWindows = root => {
    const frames = [...document.querySelectorAll('.a63-Window')]
    for (const frame of frames)
      if ((root.contains(frame) || frame.contains(root)) && isVisible(frame) && !isLeftOut(frame))
        checkWindow(frame)
  }

  // --- foreign ------------------------------------------------------------------------------

  /** A slot of its own, or a part made for it right around it. One further up may be the whole app. */
  const isOurs = element =>
    element.hasAttribute('data-slot') ||
    /select|menu|list|combobox|command|autocomplete|picker/.test(
      element.parentElement?.dataset.slot ?? ''
    )
  /** A listbox that lies in the page holds content, such as the files of a folder. */
  const isPopup = element =>
    [element, element.parentElement].some(part => read(part).style.zIndex !== 'auto')
  const checkForeign = root => {
    for (const element of root.querySelectorAll('[role="menu"], [role="listbox"], select'))
      if (
        isVisible(element) &&
        !isLeftOut(element) &&
        !isOurs(element) &&
        (!element.matches('[role="listbox"]') || isPopup(element))
      )
        report('foreign', element, `a ${element.getAttribute('role') ?? 'select'} of its own`)
  }

  // ------------------------------------------------------------------------------------------

  for (const root of roots) {
    const page = root === document.body ? { left: 0, right: innerWidth } : read(root).box
    if (isOn('edge')) {
      checkEdges(root, page)
      // A pane beside another one is a page of its own.
      if (margin === undefined)
        for (const pane of root.querySelectorAll('*')) {
          if (pane.closest('svg') || !isVisible(pane) || isLeftOut(pane)) continue
          const { box, style } = read(pane)
          if (!/auto|scroll/.test(style.overflowY) || box.width < 160 || box.height < 120) continue
          if (box.width < (page.right - page.left) * 0.95) checkEdges(pane, box)
        }
    }
    // An open dialog stands over the page with edges of its own.
    if (isOn('edge') && !scope)
      for (const layer of root.querySelectorAll('[role="dialog"], [role="alertdialog"]'))
        if (isVisible(layer) && !isLeftOut(layer)) checkEdges(layer, read(layer).box)
    if (isOn('centered') || isOn('crowded')) {
      checkButtons(root)
      checkTextButtons(root)
    }
    if (isOn('row')) checkRows(root)
    if (isOn('grid')) checkGrids(root, page)
    if (isOn('corner')) checkCorners(root)
    if (isOn('leading')) checkLeading(root)
    if (isOn('placed')) checkPlaced(root)
    if (isOn('window')) checkWindows(root)
    if (isOn('foreign')) checkForeign(root)
    if (isOn('label') || isOn('cut')) {
      const ink = inkIn(root)
      if (isOn('label') && ink.length <= 1500) checkLabels(ink)
      if (isOn('cut')) checkCuts(ink)
    }
  }
  return [...found.values()]
}
