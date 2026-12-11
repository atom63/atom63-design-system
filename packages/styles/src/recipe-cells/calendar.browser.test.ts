// Calendar's golden cells (packages/design/generated/calendar.cells.json) against Chromium; see ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/calendar.cells.json'
import binding from '../../../ui-react/src/components/calendar/calendar.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string) => {
  const node = document.createElement(tag)
  node.className = className
  return node
}
const glyph = (className: string) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', className)
  return svg as unknown as HTMLElement
}

/**
 * A Calendar as the web binding draws a cell: a month with its caption, the nav buttons, the
 * caption dropdown, a weekday header and one date. The date's states are rdp's modifiers on its
 * cell (today, selected, the range classes, outside, disabled); disabled also disables the nav.
 * Hover and focus are forced through DevTools on the date's button, the nav buttons and the
 * dropdown's select at once.
 */
async function draw(id: string): Promise<Drawn> {
  const states = id.split('+')
  const root = element('div', 'a63-Calendar')
  const months = element('div', 'a63-Calendar-months')
  const month = element('div', 'a63-Calendar-month')
  const caption = element('div', 'a63-Calendar-month-caption')
  const label = element('span', 'a63-Calendar-caption-label')
  label.textContent = 'December 2026'
  const dropdowns = element('span', 'a63-Calendar-dropdowns')
  const dropdownRoot = element('span', 'a63-Calendar-dropdown-root')
  const dropdown = element('select', 'a63-Calendar-dropdown')
  dropdown.append(new Option('December'))
  dropdownRoot.append(dropdown)
  dropdowns.append(dropdownRoot)
  caption.append(label, dropdowns)
  const nav = element('nav', 'a63-Calendar-nav')
  const navButtons = ['Previous', 'Next'].map(name => {
    const button = element('button', 'a63-Calendar-nav-button')
    button.type = 'button'
    button.ariaLabel = name
    button.disabled = states.includes('disabled')
    button.append(glyph('a63-Calendar-chevron'))
    return button
  })
  nav.append(...navButtons)
  const grid = element('table', 'a63-Calendar-month-grid')
  const weekday = element('th', 'a63-Calendar-weekday')
  weekday.textContent = 'Fr'
  const day = element('td', 'a63-Calendar-day')
  if (states.includes('today')) day.classList.add('a63-Calendar-today')
  if (states.includes('outside')) day.classList.add('a63-Calendar-outside')
  for (const range of ['range-start', 'range-middle', 'range-end'])
    if (states.includes(range)) day.classList.add(range)
  if (states.includes('selected')) day.dataset.selected = 'true'
  if (states.includes('disabled')) day.dataset.disabled = 'true'
  const dayButton = element('button', 'a63-Calendar-day-button')
  dayButton.type = 'button'
  dayButton.textContent = '11'
  day.append(dayButton)
  // The dot shows only on today's cell (the binding draws it there alone), so it is read from a
  // second date that is today and holds the same states.
  const todayCell = day.cloneNode(true) as HTMLElement
  todayCell.classList.add('a63-Calendar-today')
  const todayButton = todayCell.firstElementChild as HTMLElement
  const head = grid.createTHead().insertRow()
  head.append(weekday)
  grid.createTBody().insertRow().append(day, todayCell)
  month.append(caption, grid)
  months.append(nav, month)
  // The probes read the slots, which belong to the root.
  const probes = { root: document.createElement('i') }
  root.append(months, probes.root)
  host.replaceChildren(root)
  const forced = [
    ...(states.includes('hover') ? ['hover'] : []),
    ...(states.includes('focus-visible') ? ['focus', 'focus-visible'] : []),
  ]
  if (forced.length > 0) await force([dayButton, todayButton, navButtons[0], dropdown], forced)
  return {
    elements: {
      root,
      'caption-label': label,
      'nav-button': navButtons[0],
      chevron: navButtons[0].firstElementChild as HTMLElement,
      dropdowns,
      'dropdown-root': dropdownRoot,
      dropdown,
      weekday,
      day,
      'day-button': dayButton,
    },
    probes,
    pseudos: { 'today-dot': { element: todayButton, pseudo: '::after' } },
  }
}

describe('Calendar golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
