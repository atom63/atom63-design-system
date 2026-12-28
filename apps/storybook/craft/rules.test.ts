// The runtime craft rules on hand-written fixtures, in Chromium with real
// pointer and keyboard input. Each rule has a probe that breaks it and must be
// caught, and a fixture that follows it and must pass.
import { afterEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import {
  checkDisabledHover,
  checkFocusVisible,
  checkHorizontalOverflow,
  checkPopupOverflow,
  checkTargetSize,
  type CraftDriver,
  describeElement,
  passesSpacing,
  pointerRest,
  runCraftChecks,
} from './rules'

// The first pointer move of a run waits for the browser to settle, which took over 2s on a loaded CI
// runner (disabled-hover's first probe timed out); a hover that is forced never waits on actionability,
// so the longer limit only covers that cold start.
const POINTER = { force: true, timeout: 10_000 } as const
const driver: CraftDriver = {
  hover: element => userEvent.hover(element, POINTER),
  resetPointer: () => userEvent.hover(pointerRest(document), POINTER),
  tab: () => userEvent.tab(),
  click: element => userEvent.click(element, POINTER),
  resize: (width, height) => page.viewport(width, height),
}

function mount(html: string, css = '') {
  const style = document.createElement('style')
  style.textContent = css
  const root = document.createElement('div')
  root.innerHTML = html
  document.body.append(style, root)
  return root
}

afterEach(() => {
  document.body.replaceChildren()
})

describe('disabled-hover', () => {
  it('catches a disabled button with a hover style', async () => {
    const root = mount(
      '<button disabled class="probe">Save</button>',
      '.probe { background: rgb(255, 255, 255); } .probe:hover { background: rgb(0, 0, 0); }'
    )
    const violations = await checkDisabledHover(root, driver)
    expect(violations).toEqual([
      expect.objectContaining({ rule: 'disabled-hover', element: 'button "Save"' }),
    ])
    expect(violations[0].detail).toContain('background-color')
  })

  it('catches aria-disabled and data-disabled controls', async () => {
    const root = mount(
      '<a href="#x" aria-disabled="true" class="probe">Docs</a>' +
        '<div role="menuitem" data-disabled="" class="probe">Delete</div>',
      '.probe { display: block; padding: 8px; } .probe:hover { text-decoration: underline; color: rgb(255, 0, 0); }'
    )
    const violations = await checkDisabledHover(root, driver)
    expect(violations.map(v => v.element)).toEqual(['a "Docs"', 'div[role=menuitem] "Delete"'])
  })

  it('passes a disabled button whose hover style is scoped to enabled', async () => {
    const root = mount(
      '<button disabled class="probe">Save</button>',
      '.probe:hover:not(:disabled) { background: rgb(0, 0, 0); }'
    )
    expect(await checkDisabledHover(root, driver)).toEqual([])
  })

  it('passes a disabled control that takes no pointer events', async () => {
    const root = mount(
      '<button disabled class="probe">Save</button>',
      '.probe { pointer-events: none; } .probe:hover { background: rgb(0, 0, 0); }'
    )
    expect(await checkDisabledHover(root, driver)).toEqual([])
  })
})

describe('target-size', () => {
  it('catches a 16px icon button next to another target', () => {
    const root = mount(
      '<div style="display: flex; gap: 2px">' +
        '<button aria-label="Close" style="width: 16px; height: 16px; padding: 0"></button>' +
        '<button style="width: 80px; height: 32px">Save</button>' +
        '</div>'
    )
    expect(checkTargetSize(root)).toEqual([
      expect.objectContaining({ rule: 'target-size', element: 'button "Close"' }),
    ])
  })

  it('does not count a focusable scroll region as a target', () => {
    const root = mount(
      '<div>' +
        '<main tabindex="0" style="height: 40px; overflow-y: auto">Content</main>' +
        '<button aria-label="Close" style="width: 16px; height: 16px; padding: 0"></button>' +
        '</div>'
    )
    expect(checkTargetSize(root)).toEqual([])
  })

  it('passes a 24px button', () => {
    const root = mount(
      '<div style="display: flex; gap: 0">' +
        '<button aria-label="Close" style="width: 24px; height: 24px; padding: 0"></button>' +
        '<button style="width: 24px; height: 24px; padding: 0">A</button>' +
        '</div>'
    )
    expect(checkTargetSize(root)).toEqual([])
  })

  it('passes an undersized target with enough space around it (spacing exception)', () => {
    const root = mount(
      '<div style="display: flex; gap: 12px; align-items: center">' +
        '<button aria-label="Close" style="width: 16px; height: 16px; padding: 0"></button>' +
        '<button style="width: 80px; height: 32px">Save</button>' +
        '</div>'
    )
    expect(checkTargetSize(root)).toEqual([])
  })

  it('passes an inline link in running text', () => {
    const root = mount(
      '<p style="font-size: 12px; line-height: 16px">Read the <a href="#docs">docs</a> or ' +
        '<a href="#guide">the guide</a> first.</p>'
    )
    expect(checkTargetSize(root)).toEqual([])
  })

  it('measures a checkbox by the label that wraps it', () => {
    const root = mount(
      '<label style="display: inline-flex; align-items: center; gap: 8px; min-height: 24px">' +
        '<input type="checkbox" style="width: 16px; height: 16px; margin: 0"> Remember me</label>' +
        '<button style="width: 80px; height: 32px">Save</button>'
    )
    expect(checkTargetSize(root)).toEqual([])
  })

  it('skips visually hidden and disabled controls', () => {
    const root = mount(
      '<input type="radio" style="position: absolute; width: 1px; height: 1px; opacity: 0">' +
        '<button disabled style="width: 16px; height: 16px; padding: 0">x</button>' +
        '<button style="width: 80px; height: 32px">Save</button>'
    )
    expect(checkTargetSize(root)).toEqual([])
  })

  it('skips a target covered by another element', () => {
    const root = mount(
      '<div style="position: relative; width: 120px; height: 40px">' +
        '<button aria-label="Behind" style="position: absolute; inset: 0 auto auto 0; width: 16px; height: 16px; padding: 0"></button>' +
        '<div style="position: absolute; inset: 0; background: white"></div>' +
        '</div>' +
        '<button style="width: 80px; height: 32px">Save</button>'
    )
    expect(checkTargetSize(root)).toEqual([])
  })

  it('applies the circle test between two undersized targets', () => {
    const box = (left: number) => ({
      left,
      top: 0,
      right: left + 16,
      bottom: 16,
      width: 16,
      height: 16,
    })
    expect(passesSpacing(box(0), [{ box: box(20), undersized: true }])).toBe(false)
    expect(passesSpacing(box(0), [{ box: box(24), undersized: true }])).toBe(true)
  })
})

describe('focus-visible', () => {
  it('catches an element that hides its focus ring', async () => {
    mount(
      '<button class="bare">One</button><button class="ring">Two</button>',
      '.bare, .ring { outline: none; } .ring:focus-visible { box-shadow: 0 0 0 2px rgb(0, 0, 255); }'
    )
    expect(await checkFocusVisible(document, driver)).toEqual([
      expect.objectContaining({ rule: 'focus-visible', element: 'button "One"' }),
    ])
  })

  it('accepts a ring on the parent or a pseudo-element', async () => {
    mount(
      '<div class="field"><input aria-label="Name" class="input"></div>' +
        '<button class="pseudo">Go</button>',
      `.input, .pseudo { outline: none; }
       .field:focus-within { box-shadow: 0 0 0 2px rgb(0, 0, 255); }
       .pseudo { position: relative; }
       .pseudo::after { content: ''; position: absolute; inset: -2px; opacity: 0; box-shadow: 0 0 0 2px rgb(0, 0, 255); }
       .pseudo:focus-visible::after { opacity: 1; }`
    )
    expect(await checkFocusVisible(document, driver)).toEqual([])
  })

  it('accepts a changing field fill around an editable combobox', async () => {
    mount(
      '<div class="field"><input role="combobox" aria-label="Search" aria-expanded="true"></div>' +
        '<div class="field unchanged"><input role="combobox" aria-label="Unchanged" aria-expanded="true"></div>',
      `.field { position: relative; }
       .field input { outline: none; background: transparent; }
       .field::before { content: ''; position: absolute; inset: 0; pointer-events: none; background: rgb(225, 225, 225); }
       .field:not(.unchanged):has(> input:focus-visible)::before { background: rgb(180, 180, 180); }`
    )
    expect((await checkFocusVisible(document, driver)).map(v => v.element)).toEqual([
      'input[role=combobox] "Unchanged"',
    ])
  })

  it('accepts a caret that takes its own colour on focus, not a bare text field', async () => {
    mount(
      '<div><input role="searchbox" aria-label="Own caret" class="own"></div>' +
        '<div><input role="searchbox" aria-label="Plain caret"></div>',
      `input { outline: none; color: rgb(20, 20, 20); }
       .own:focus-visible { caret-color: rgb(0, 100, 255); }`
    )
    expect((await checkFocusVisible(document, driver)).map(v => v.element)).toEqual([
      'input[role=searchbox] "Plain caret"',
    ])
  })

  it('catches a ring drawn on :focus, which a pointer press shows too', async () => {
    mount(
      '<button class="probe">Save</button>',
      '.probe { outline: none; } .probe:focus { box-shadow: 0 0 0 2px rgb(0, 0, 255); }'
    )
    expect(await checkFocusVisible(document, driver)).toEqual([
      expect.objectContaining({ rule: 'focus-visible', element: 'button "Save" (pointer press)' }),
    ])
  })

  it('catches an option or menu item that shows focus with a highlight fill alone', async () => {
    mount(
      '<div role="listbox" aria-label="Fruit"><div role="option" tabindex="0" class="item">Apple</div></div>' +
        '<div role="menu" aria-label="File"><div role="menuitem" tabindex="0" class="item">Open</div></div>',
      '.item { outline: none; } .item:focus { background: rgb(235, 235, 235); }'
    )
    expect((await checkFocusVisible(document, driver)).map(v => v.element)).toEqual([
      'div[role=option] "Apple"',
      'div[role=menuitem] "Open"',
    ])
  })

  it('accepts that fill in Modern, and still catches a row there with no fill', async () => {
    mount(
      '<div data-a63-theme="modern"><div role="menu" aria-label="File"><div role="menuitem" tabindex="0" class="item">Open</div><div role="menuitem" tabindex="0" class="bare">Save</div></div></div>',
      '.item, .bare { outline: none; } .item:focus { background: rgb(235, 235, 235); }'
    )
    expect((await checkFocusVisible(document, driver)).map(v => v.element)).toEqual([
      'div[role=menuitem] "Save"',
    ])
  })

  it('passes the default :focus-visible outline', async () => {
    mount('<button>One</button><a href="#two">Two</a>')
    expect(await checkFocusVisible(document, driver)).toEqual([])
  })
})

describe('runCraftChecks', () => {
  it('skips the rules a story opts out of', async () => {
    mount(
      '<button aria-label="Close" style="width: 16px; height: 16px; padding: 0; outline: none"></button>' +
        '<button aria-label="Open" style="width: 16px; height: 16px; padding: 0"></button>'
    )
    const all = await runCraftChecks(document, driver)
    expect(new Set(all.map(v => v.rule))).toEqual(new Set(['target-size', 'focus-visible']))
    const some = await runCraftChecks(document, driver, { disable: ['target-size'] })
    expect(some.map(v => v.rule)).toEqual(['focus-visible'])
  })

  it('describes elements by tag, role or type, and name', () => {
    const root = mount(
      '<div role="tab">Overview</div><input type="checkbox" aria-label="Agree"><button></button>'
    )
    expect([...root.children].map(describeElement)).toEqual([
      'div[role=tab] "Overview"',
      'input[type=checkbox] "Agree"',
      'button (unnamed)',
    ])
  })
})

describe('horizontal-overflow', () => {
  it('catches a grid with no column template around a wide image', () => {
    mount(
      '<div class="probe"><img alt="Wide shot" width="2560" height="10" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></div>',
      '.probe { display: grid; } .probe img { max-width: none; }'
    )
    const violations = checkHorizontalOverflow(document)
    expect(violations).toEqual([
      // The grid box itself is as wide as the page; its implicit track and the image are not.
      expect.objectContaining({ rule: 'horizontal-overflow', element: 'img "Wide shot"' }),
    ])
  })

  it('catches a fixed-width row, reported at its outermost box', () => {
    mount('<div style="width: 900px"><p style="width: 900px">Wide row</p></div>')
    expect(checkHorizontalOverflow(document).map(v => v.element)).toEqual(['div "Wide row"'])
  })

  it('passes content held to its column or scrolled inside its own container', () => {
    mount(
      '<div style="display: grid; grid-template-columns: minmax(0, 1fr)"><img alt="" style="max-width: 100%" width="2560" height="10" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></div>' +
        '<div style="overflow-x: auto"><pre style="width: 1200px">long code</pre></div>'
    )
    expect(checkHorizontalOverflow(document)).toEqual([])
  })

  const popup = (content: string, style = 'width: 300px; overflow-y: auto') =>
    mount(`<div style="position: fixed; top: 0; left: 5px; ${style}">${content}</div>`)
  const row =
    '<div style="display: flex">' +
    ['One', 'Two', 'Three']
      .map(day => `<button style="flex: none; width: 120px">${day}</button>`)
      .join('') +
    '</div>'

  it('catches a control cut off by a popup, which the page itself does not show', async () => {
    popup(row)
    expect(checkHorizontalOverflow(document)).toEqual([])
    expect(checkPopupOverflow(document)).toEqual([
      expect.objectContaining({
        rule: 'horizontal-overflow',
        element: 'button "Three" (in a popup)',
      }),
    ])
  })

  it('catches text a popup carries past the viewport', async () => {
    await page.viewport(320, 844)
    popup('<p style="width: 400px">Wide text</p>', '')
    expect(checkPopupOverflow(document).map(v => v.element)).toEqual(['p "Wide text" (in a popup)'])
  })

  it('passes a popup that fits, and a wide table or code block scrolling inside one', () => {
    popup('<button>Save</button><p>Text that wraps in the popup it sits in, line after line.</p>')
    popup(
      '<div style="overflow-x: auto"><table><tr><td><div style="width: 900px">Cell</div></td></tr></table></div>' +
        '<pre style="overflow-x: auto"><code style="display: block; width: 900px">code</code></pre>'
    )
    expect(checkPopupOverflow(document)).toEqual([])
  })

  const overflowing = async () => {
    const { innerWidth } = window
    const found = await runCraftChecks(document, driver)
    expect(window.innerWidth).toBe(innerWidth)
    return found.filter(v => v.rule === 'horizontal-overflow').map(v => [v.element, v.detail])
  }

  it('catches a box that fits a 390px phone but not the 320px of WCAG reflow', async () => {
    mount('<div style="width: 360px">Fixed box</div>')
    expect(await overflowing()).toEqual([['div "Fixed box"', 'spans 0–360px in a 320px viewport']])
  })

  it('catches a layout that overflows at 390px and has switched by 320px', async () => {
    mount(
      '<div class="probe">Switching box</div>',
      '.probe { width: 420px } @media (width < 24rem) { .probe { width: auto } }'
    )
    expect(await overflowing()).toEqual([
      ['div "Switching box"', 'spans 0–420px in a 390px viewport'],
    ])
  })

  it('reports a box that overflows at both widths once', async () => {
    mount('<div style="width: 900px">Wide box</div>')
    expect(await overflowing()).toHaveLength(1)
  })
})
