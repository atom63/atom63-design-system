// Window's golden cells (packages/design/generated/window.cells.json) against Chromium; see ./cells.ts.
import { cdp } from 'vitest/browser'
import { describe, expect, it } from 'vitest'

import '../../../ui-react/src/desktop/window/window.css'
import table from '../../../design/generated/window.cells.json'
import binding from '../../../ui-react/src/desktop/window/window.binding.json'
import { checkCells, force, host, type Drawn } from './cells'

/**
 * A Window as the web binding draws a cell: its title bar with the three controls over the bar of its menus, in the system
 * its control style belongs to. The pointer is over Close and the group around it at once.
 */
async function draw(id: string): Promise<Drawn> {
  const [controlStyle, state] = id.split('/')
  const element = (tag: string, name: string) => {
    const node = document.createElement(tag)
    node.className = name ? `a63-Window-${name}` : 'a63-Window'
    return node
  }
  const root = element('section', '')
  root.dataset.controlStyle = controlStyle
  root.dataset.a63Os = controlStyle === 'caption' ? 'windows' : 'macos'
  if (state === 'inactive' || state === 'maximized') root.dataset[state] = ''
  const bar = element('div', 'title-bar')
  const title = element('div', 'title')
  title.textContent = 'Notes'
  const controls = element('div', 'controls')
  const probes: Record<string, HTMLElement> = { root: document.createElement('i') }
  const buttons = Object.fromEntries(
    ['close', 'minimize', 'maximize'].map(action => {
      const button = element('button', 'control')
      button.dataset.action = action
      const light = element('span', 'light')
      light.append(element('span', 'glyph'))
      probes[action] = document.createElement('i')
      button.append(light, probes[action])
      controls.append(button)
      return [action, button]
    })
  )
  const menuBar = element('div', 'menu-bar')
  const heading = element('div', 'heading')
  bar.append(controls, title, heading)
  const toolbar = element('div', 'title-bar')
  toolbar.dataset.variant = 'toolbar'
  const [tools, tool, toolOn, field] = [
    'a63-Toolbar-group',
    'a63-Toolbar-button',
    'a63-Toolbar-button',
    'a63-InputGroup',
  ].map(name => {
    const node = document.createElement('div')
    node.className = name
    return node
  })
  if (!tools || !tool || !toolOn || !field) throw new Error('no tools')
  toolOn.dataset.pressed = ''
  tools.append(tool, toolOn)
  toolbar.append(tools, field)
  const content = element('div', 'body')
  const sidebar = element('div', 'sidebar')
  // The same two with a title bar right over them, where a filled bar is the edge.
  const contentAtBar = element('div', 'body')
  const sidebarAtBar = element('div', 'sidebar')
  root.append(bar, menuBar, sidebar, content, toolbar, sidebarAtBar, contentAtBar, probes.root)
  host.replaceChildren(root)
  // Close has fills of its own, so the plain control is Minimize.
  const pressed = [buttons.close, buttons.minimize]
  if (state === 'hover') await force([controls, ...pressed], ['hover'])
  if (state === 'pressed') await force(pressed, ['active'])
  if (state === 'focus-visible') await force(buttons.minimize, ['focus', 'focus-visible'])
  const light = buttons.minimize.querySelector<HTMLElement>('.a63-Window-light')
  const glyph = buttons.minimize.querySelector<HTMLElement>('.a63-Window-glyph')
  if (!light || !glyph) throw new Error('no light')
  return {
    elements: {
      root,
      'title-bar': bar,
      'menu-bar': menuBar,
      heading,
      toolbar,
      tools,
      tool,
      'tool-on': toolOn,
      field,
      content,
      'content-at-bar': contentAtBar,
      sidebar,
      'sidebar-at-bar': sidebarAtBar,
      title,
      controls,
      control: buttons.minimize,
      light,
      glyph,
      ...buttons,
    },
    probes,
    pseudos: { edge: { element: root, pseudo: '::after' } },
  }
}

describe('Window golden cells match Chromium', () => {
  checkCells(table, binding.slotPrefix, draw, { atLeast: 60 })
})

describe('Window lights without their colours', () => {
  it('show their signs in forced colors', async () => {
    const session = cdp() as { send: (method: string, params: object) => Promise<unknown> }
    const glyph = (await draw('traffic/front')).elements.glyph
    if (!(glyph instanceof HTMLElement)) throw new Error('no glyph')
    glyph.style.transition = 'none'
    expect(getComputedStyle(glyph).opacity).toBe('0')
    await session.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'forced-colors', value: 'active' }],
    })
    try {
      expect(getComputedStyle(glyph).opacity).toBe('1')
    } finally {
      await session.send('Emulation.setEmulatedMedia', { features: [] })
    }
  })
})
