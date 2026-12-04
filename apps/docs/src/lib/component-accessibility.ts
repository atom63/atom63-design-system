import { getA11yPattern } from '@atom63/ui-foundation'

import { getComponentContractDoc } from './component-contract'

/**
 * What a keyboard and a screen reader get from a component, for its docs page.
 *
 * A component bound to an APG pattern contract (`accessibility.pattern` in its
 * contract) reads its keyboard map and structure rules from that pattern, the
 * same data the Storybook `a11y` tests play against its stories, so the page
 * cannot promise a key the tests do not press. A component with no pattern
 * contract yet keeps hand-written notes below, recorded from its stories with
 * the keyboard and the accessibility tree; each says what the component does
 * today, gaps included, so a caller knows what to add.
 */

export type KeyboardRow = { key: string; optional?: boolean; result: string }

export type ComponentAccessibilityDoc = {
  keyboard: readonly KeyboardRow[]
  /** Where the rows come from: the bound pattern, or notes recorded from the stories. */
  pattern?: { name: string; source: string }
  screenReader: readonly string[]
}

type AccessibilityNotes = { keyboard: readonly KeyboardRow[]; screenReader: readonly string[] }

const notes: Record<string, AccessibilityNotes> = {
  autocomplete: {
    keyboard: [
      { key: 'Typing', result: 'Filters the options and opens the list.' },
      {
        key: 'Down Arrow / Up Arrow',
        result:
          'Highlights the next or previous option. Focus stays in the input; the highlight moves through aria-activedescendant.',
      },
      { key: 'Enter', result: 'Picks the highlighted option and closes the list.' },
      { key: 'Escape', result: 'Closes the list and keeps what was typed.' },
    ],
    screenReader: [
      'The input is a combobox with aria-haspopup="listbox" and aria-expanded; the list is a listbox of options.',
      'Name the input with a visible Label or aria-label; the placeholder is not a name.',
    ],
  },
  menubar: {
    keyboard: [
      { key: 'Left Arrow / Right Arrow', result: 'Moves between the menus in the bar.' },
      {
        key: 'Down Arrow, Enter or Space',
        result: 'Opens the focused menu and moves focus to its first item.',
      },
      {
        key: 'Right Arrow / Left Arrow (in a menu)',
        result: 'Opens a submenu, or moves to the next or previous menu in the bar.',
      },
      {
        key: 'Escape',
        result: 'Closes the menu and returns focus to its item in the bar.',
      },
    ],
    screenReader: [
      'The bar is a menubar and each of its items a menuitem with aria-haspopup="menu" and aria-expanded; open menus are menus of menuitems.',
      'One item in the bar is in the Tab order at a time, so Tab leaves the bar instead of walking it.',
    ],
  },
  'navigation-menu': {
    keyboard: [
      { key: 'Tab', result: 'Moves through the triggers and the open panel’s links in order.' },
      {
        key: 'Left Arrow / Right Arrow',
        result: 'Moves between the top-level triggers and links.',
      },
      {
        key: 'Enter or Space',
        result: 'Opens a trigger’s panel and moves focus to its first link.',
      },
      { key: 'Escape', result: 'Closes the panel and returns focus to its trigger.' },
    ],
    screenReader: [
      'The menu is a nav landmark of buttons and links, not an ARIA menu: site navigation keeps link semantics.',
      'Each trigger is a button with aria-expanded; give the nav an aria-label when the page has another nav.',
    ],
  },
  'number-field': {
    keyboard: [
      { key: 'Up Arrow / Down Arrow', result: 'Adds or subtracts one step.' },
      {
        key: 'Shift + Up Arrow / Down Arrow',
        result: 'Adds or subtracts the large step (10 by default).',
      },
      {
        key: 'Alt + Up Arrow / Down Arrow',
        result: 'Adds or subtracts the small step (0.1 by default).',
      },
      { key: 'Home / End', result: 'Sets the minimum or the maximum, when the field has one.' },
    ],
    screenReader: [
      'The input is a text field with inputmode="numeric" and aria-roledescription="Number field", so the value reads as typed and formatted for the locale.',
      'The increase and decrease buttons are named but left out of the Tab order: the arrow keys do the same from the input.',
      'Name the field with a Label or aria-label; the unit belongs in the label or the format, not in a placeholder.',
    ],
  },
  popover: {
    keyboard: [
      { key: 'Enter or Space', result: 'Opens the popover and moves focus into it.' },
      {
        key: 'Tab / Shift + Tab',
        result:
          'Moves through the popover’s controls; Shift + Tab from the first returns to the trigger.',
      },
      { key: 'Escape', result: 'Closes the popover and returns focus to the trigger.' },
    ],
    screenReader: [
      'The popup is a non-modal dialog named by PopoverTitle (aria-labelledby): the rest of the page stays reachable.',
      'The trigger carries aria-haspopup="dialog" and aria-expanded.',
      'Give the popover a PopoverTitle, visually hidden if the design has no heading, so the dialog has a name.',
    ],
  },
  'scroll-area': {
    keyboard: [
      {
        key: 'Tab',
        result: 'Focuses the scrolling viewport when nothing inside it can take focus.',
      },
      {
        key: 'Arrow keys, Page Up / Page Down, Home / End',
        result: 'Scroll the focused viewport.',
      },
    ],
    screenReader: [
      'The viewport is focusable (tabindex="0") so keyboard users can scroll it; the scrollbars are decoration and stay out of the accessibility tree.',
      'Content reads in source order; when the area holds a list or a region of its own, label that element rather than the viewport.',
    ],
  },
  table: {
    keyboard: [
      {
        key: 'Tab',
        result:
          'Reaches only the controls inside cells. The table itself takes no focus; screen readers move by cell with their own table commands.',
      },
    ],
    screenReader: [
      'Table renders a native table, so rows, column headers and cells keep their roles and screen readers announce the header with each cell.',
      'Give every table a TableCaption (visually hidden if needed) to name it.',
      'Put column headers in TableHeader as TableHead cells; a header that names a row is a TableHead inside that row.',
      'A table is for reading and comparing; a grid that moves focus cell by cell is a different pattern and is not what Table provides.',
    ],
  },
  tooltip: {
    keyboard: [
      { key: 'Tab (focus the trigger)', result: 'Shows the tooltip, as hovering does.' },
      { key: 'Escape', result: 'Hides the tooltip; focus stays on the trigger.' },
    ],
    screenReader: [
      'The tooltip text is not announced: the popup is not linked to its trigger, so a screen reader reads only the trigger’s own name.',
      'Give every trigger its own accessible name (visible text or aria-label); an icon-only button with only a tooltip has no name.',
      'Keep tooltip text supplementary, never the only place a fact or an action lives, since touch screens never show it.',
    ],
  },
}

/** The slugs with hand-written notes, for the tests. */
export const accessibilityNoteSlugs = Object.keys(notes)

export function getComponentAccessibilityDoc(slug: string): ComponentAccessibilityDoc | null {
  const contract = getComponentContractDoc(slug)
  if (contract?.accessibility) {
    const pattern = getA11yPattern(contract.accessibility.id)
    const options = Object.fromEntries(contract.accessibility.options)
    const keyboard = pattern.keyboard
      .filter(row => Object.entries(row.when ?? {}).every(([key, value]) => options[key] === value))
      .map(row => ({
        key: row.key,
        result: row.result,
        ...(row.requirement === 'optional' ? { optional: true } : {}),
      }))
    return {
      keyboard,
      pattern: { name: pattern.name, source: pattern.source },
      screenReader: pattern.structure
        .filter(check => check.requirement === 'required')
        .map(check => check.rule),
    }
  }
  const note = notes[slug]
  return note ? { keyboard: note.keyboard, screenReader: note.screenReader } : null
}

export const componentAccessibilityHeading = 'Keyboard and screen readers'

export function componentAccessibilityMarkdown(slug: string): string {
  const doc = getComponentAccessibilityDoc(slug)
  if (!doc) {
    return ''
  }
  const lines = [`## ${componentAccessibilityHeading}`, '']
  lines.push(
    doc.pattern
      ? `Follows the [${doc.pattern.name}](${doc.pattern.source}) pattern; the Storybook \`a11y\` tests press these keys against the component's stories.`
      : 'Recorded from the component’s stories; no pattern contract checks it yet.',
    ''
  )
  if (doc.keyboard.length > 0) {
    lines.push('| Key | Result |', '| --- | --- |')
    for (const row of doc.keyboard) {
      lines.push(`| ${row.key}${row.optional ? ' (optional)' : ''} | ${row.result} |`)
    }
    lines.push('')
  }
  for (const item of doc.screenReader) lines.push(`- ${item}`)
  return lines.join('\n').trimEnd()
}
