// Sidebar's golden cells (packages/design/generated/sidebar.cells.json) against Chromium; see
// ./cells.ts.
import { describe } from 'vitest'

import table from '../../../design/generated/sidebar.cells.json'
import binding from '../../../ui-react/src/components/sidebar/sidebar.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

const element = (tag: string, className: string, data: Record<string, string> = {}) => {
  const node = document.createElement(tag)
  node.className = className
  Object.assign(node.dataset, data)
  return node
}

/**
 * A Sidebar as the web binding draws a cell: a wrapper holding the desktop column (its variant,
 * side and state) with its gap, container and surface, a header with a search field, a
 * separator, a group with its label, action and a menu (a row button with its badge and action,
 * a static row with a badge of its own, and a nested list with one nested row), a footer and the
 * content beside it; then a static column in its own variant in a wrapper of its own (the
 * --sidebar-* aliases are declared on the wrapper, as SidebarProvider renders it), and the
 * content beside an inset column in a third wrapper, as the content plate is read only there, with
 * the cell's scroll.
 * The badge beside the row button is the row badge, which follows the row's state; the menu
 * badge's own look is read on the badge beside the static row. The cell's states go on the elements that
 * show them: the row and the nested row are current, disabled, open or pressed; hover and focus
 * are forced on every element that answers them. A cell id ending `@md` is drawn at that width.
 */
async function draw(id: string): Promise<Drawn> {
  const [
    variant,
    side,
    insetScroll,
    staticVariant,
    menuButtonVariant,
    menuButtonSize,
    menuButtonTone,
    menuRowSize,
    menuSubButtonSize,
    menuSubButtonTone,
    stateText,
  ] = id.split('/')
  const states = stateText.replace(/@.*$/, '').split('+')
  const wrapper = element('div', 'a63-Sidebar-wrapper')
  const root = element('div', 'a63-Sidebar-root', {
    slot: 'sidebar',
    variant,
    side,
    state: states.includes('collapsed') ? 'collapsed' : 'expanded',
    collapsible: '',
  })
  const gap = element('div', 'a63-Sidebar-gap')
  const container = element('div', 'a63-Sidebar-container', { side })
  const inner = element('div', 'a63-Sidebar-inner')
  const header = element('div', 'a63-Sidebar-header')
  const input = element('input', 'a63-Sidebar-input')
  header.append(input)
  const separator = element('div', 'a63-Sidebar-separator')
  const group = element('div', 'a63-Sidebar-group')
  const groupLabel = element('div', 'a63-Sidebar-group-label')
  groupLabel.textContent = 'Projects'
  const groupAction = element('button', 'a63-Sidebar-group-action')
  const menu = element('ul', 'a63-Sidebar-menu')
  const item = element('li', 'a63-Sidebar-menu-item')
  const menuButton = element('button', 'a63-Sidebar-menu-button', {
    sidebar: 'menu-button',
    variant: menuButtonVariant,
    size: menuButtonSize,
    tone: menuButtonTone,
  })
  menuButton.textContent = 'Inbox'
  const badge = element('div', 'a63-Sidebar-menu-badge')
  badge.textContent = '24'
  const menuAction = element('button', 'a63-Sidebar-menu-action', { sidebar: 'menu-action' })
  item.append(menuButton, badge, menuAction)
  const rowItem = element('li', 'a63-Sidebar-menu-item')
  const menuRow = element('div', 'a63-Sidebar-menu-row', { size: menuRowSize })
  menuRow.textContent = 'Archive'
  const rowBadge = element('div', 'a63-Sidebar-menu-badge')
  rowItem.append(menuRow, rowBadge)
  const subItem = element('li', 'a63-Sidebar-menu-item')
  const menuSub = element('ul', 'a63-Sidebar-menu-sub')
  const subButton = element('a', 'a63-Sidebar-menu-sub-button', {
    size: menuSubButtonSize,
    tone: menuSubButtonTone,
  })
  subButton.setAttribute('href', '#drafts')
  subButton.textContent = 'Drafts'
  menuSub.append(element('li', 'a63-Sidebar-menu-sub-item'))
  menuSub.firstElementChild?.append(subButton)
  subItem.append(menuSub)
  menu.append(item, rowItem, subItem)
  group.append(groupLabel, groupAction, menu)
  const footer = element('div', 'a63-Sidebar-footer')
  inner.append(header, separator, group, footer)
  container.append(inner)
  root.append(gap, container)
  const inset = element('main', 'a63-Sidebar-inset')
  wrapper.append(root, inset)
  const still = element('div', 'a63-Sidebar a63-Sidebar--static', {
    slot: 'sidebar',
    variant: staticVariant,
  })
  const stillWrapper = element('div', 'a63-Sidebar-wrapper')
  stillWrapper.append(still)
  const plateWrapper = element('div', 'a63-Sidebar-wrapper')
  const plate = element('main', 'a63-Sidebar-inset')
  if (insetScroll === 'region') plate.dataset.scroll = insetScroll
  // Only a content area that scrolls on its own takes focus.
  if (states.includes('focus-visible')) inset.dataset.scroll = 'region'
  plateWrapper.append(element('div', '', { slot: 'sidebar', variant: 'inset' }), plate)

  if (states.includes('current')) {
    menuButton.dataset.active = 'true'
    subButton.dataset.active = 'true'
  }
  if (states.includes('open')) menuButton.dataset.open = ''
  if (states.includes('disabled')) {
    menuButton.setAttribute('aria-disabled', 'true')
    subButton.setAttribute('aria-disabled', 'true')
  }
  const elements: Record<string, HTMLElement> = {
    root,
    static: still,
    gap,
    container,
    inner,
    inset,
    'inset-plate': plate,
    input,
    header,
    footer,
    separator,
    group,
    'group-label': groupLabel,
    'group-action': groupAction,
    menu,
    'menu-button': menuButton,
    'menu-row': menuRow,
    'menu-action': menuAction,
    'menu-badge': rowBadge,
    'row-badge': badge,
    'menu-sub': menuSub,
    'menu-sub-button': subButton,
  }
  const probes: Record<string, HTMLElement> = {}
  for (const [name, node] of Object.entries(elements)) {
    if (node instanceof HTMLInputElement) continue
    probes[name] = document.createElement('i')
    node.append(probes[name])
  }
  host.replaceChildren(wrapper, stillWrapper, plateWrapper)
  const pseudo: string[] = []
  if (states.includes('hover')) pseudo.push('hover')
  if (states.includes('pressed')) pseudo.push('active')
  if (states.includes('focus-visible')) pseudo.push('focus', 'focus-visible')
  if (pseudo.length > 0)
    await force(
      states.includes('focus-visible')
        ? [inset, groupLabel, groupAction, menuButton, menuAction, subButton]
        : [groupAction, menuButton, menuAction, subButton],
      pseudo
    )
  return {
    elements,
    probes,
    pseudos: {
      'group-action-plate': { element: groupAction, pseudo: '::after' },
      'menu-action-plate': { element: menuAction, pseudo: '::after' },
      'menu-button-plate': { element: menuButton, pseudo: '::after' },
      'menu-sub-button-plate': { element: subButton, pseudo: '::after' },
    },
  }
}

describe('Sidebar golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 20 })
})
