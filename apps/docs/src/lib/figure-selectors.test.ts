import { describe, expect, it } from 'vitest'
import {
  bindingPartSelectors,
  type FigureBinding,
  forcedSelector,
  pseudoStatesIn,
  stateTarget,
  waitsForPseudoState,
  widenedSelector,
} from './figure-selectors'

const binding: FigureBinding = {
  parts: {
    glyph: { in: 'item', selector: ' svg::before' },
    item: { at: '.a63-X-item' },
    label: ' .a63-X-label',
    root: '',
  },
  root: ['.a63-X', '.a63-XGroup'],
  states: {
    checked: ['[data-checked]'],
    hover: { part: 'item', selectors: [':where(:not([data-disabled])):hover'] },
    leaving: [{ part: 'label', selectors: ['[data-ending-style]'] }],
  },
}

describe('figure selectors', () => {
  it('forces a pseudo-class and leaves an escaped class name alone', () => {
    expect(forcedSelector('.hover\\:x:hover .y:focus-visible')).toBe(
      '.hover\\:x[data-figure-force~="hover"] .y[data-figure-force~="focus-visible"]'
    )
    expect(pseudoStatesIn('.a:focus-within, .b:active')).toEqual(['focus-within', 'active'])
    expect(pseudoStatesIn('.a::before')).toEqual([])
  })

  it('widens a pseudo-class in place, so a negated one keeps its meaning', () => {
    expect(widenedSelector('.x:not(:hover):active')).toBe(
      '.x:not(:is(:hover, [data-figure-force~="hover"])):is(:active, [data-figure-force~="active"])'
    )
    expect(waitsForPseudoState('.x:not(:where(:hover))')).toBe(false)
    expect(waitsForPseudoState('.x:not([data-disabled]):hover')).toBe(true)
  })

  it('finds a part under each root, by itself, or inside another part', () => {
    expect(bindingPartSelectors(binding, 'label')).toEqual([
      '.a63-X .a63-X-label',
      '.a63-XGroup .a63-X-label',
    ])
    expect(bindingPartSelectors(binding, 'glyph')).toEqual(['.a63-X-item svg'])
    expect(bindingPartSelectors(binding, 'unknown')).toEqual([])
  })

  it('puts a state on the part the binding puts it on', () => {
    expect(stateTarget(binding, 'hover')).toEqual({
      matches: ['.a63-X-item:where(:not([data-disabled]))[data-figure-force~="hover"]'],
      on: ['.a63-X-item'],
      pseudo: ['hover'],
    })
    expect(stateTarget(binding, 'checked')?.pseudo).toEqual([])
    expect(stateTarget(binding, 'leaving')?.on).toEqual([
      '.a63-X .a63-X-label',
      '.a63-XGroup .a63-X-label',
    ])
    expect(stateTarget(binding, 'pressed')?.pseudo).toEqual(['active'])
    expect(stateTarget(binding, 'open')).toBeNull()
  })
})
