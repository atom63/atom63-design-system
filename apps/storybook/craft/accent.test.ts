// The composition policy `accent-cues` on hand-written fixtures, in Chromium.
import { afterEach, describe, expect, it } from 'vitest'

import { ACCENT_BUDGET, checkAccentCues } from './accent'

const ACCENT = 'rgb(5, 93, 210)'

function mount(html: string) {
  const root = document.createElement('div')
  root.style.cssText = `--a63-action-primary: ${ACCENT}; --a63-text-accent: ${ACCENT}; padding: 16px`
  root.innerHTML = html
  document.body.append(root)
  return root
}

afterEach(() => {
  document.body.replaceChildren()
})

const primary = (label: string) =>
  `<button data-slot="button" data-variant="primary" style="background: ${ACCENT}; color: white; padding: 8px"><span>${label}</span></button>`

describe('accent cues', () => {
  it('reads its budget from the policy', () => {
    expect(ACCENT_BUDGET).toBe(2)
  })

  it('passes a view at its budget and counts nested paint once', () => {
    const root = mount(
      primary('Save') + `<a data-slot="button" data-variant="link" href="#">Learn more</a>`
    )
    expect(checkAccentCues(root)).toEqual([])
  })

  it('fails a view over its budget, naming every cue', () => {
    const root = mount(
      primary('Save') +
        `<div data-tone="accent" style="width: 80px; height: 8px">Progress</div>` +
        `<span style="display: block; color: ${ACCENT}">New</span>`
    )
    const [violation] = checkAccentCues(root)
    expect(violation?.rule).toBe('accent-cues')
    expect(violation?.detail).toMatch(/^3 accent cues \(budget 2\)/)
    expect(violation?.detail).toContain('"New"')
  })

  it('leaves out links inside a sentence and checked choice controls', () => {
    const root = mount(
      primary('Save') +
        `<p>Read <a href="#" style="color: ${ACCENT}">the guide</a> and <a href="#" style="color: ${ACCENT}">the FAQ</a> first.</p>` +
        `<span role="switch" aria-checked="true" aria-label="Alerts" style="display: block; width: 40px; height: 24px; background: ${ACCENT}"></span>` +
        `<span role="checkbox" aria-checked="true" aria-label="Agree" style="display: block; width: 16px; height: 16px; background: ${ACCENT}"></span>`
    )
    expect(checkAccentCues(root)).toEqual([])
  })

  it('leaves out a neutral Progress a theme paints in the accent, and counts one that asks for it', () => {
    const bar = (tone: string) =>
      `<div data-tone="${tone}"><div class="a63-Progress-indicator" style="width: 80px; height: 8px; background: ${ACCENT}"></div></div>`
    const two = primary('Save') + primary('Send')
    expect(checkAccentCues(mount(two + bar('neutral')))).toEqual([])
    expect(checkAccentCues(mount(two + bar('accent')))).toHaveLength(1)
  })

  it('counts each theme scope as a view of its own', () => {
    const view = (theme: string) =>
      `<div data-a63-theme="${theme}" data-a63-mode="light">${primary('Save')}${primary('Send')}</div>`
    const root = mount(view('aqua') + view('retro'))
    expect(checkAccentCues(root)).toEqual([])
    root
      .querySelector('[data-a63-theme="retro"]')
      ?.insertAdjacentHTML('beforeend', primary('Share'))
    expect(checkAccentCues(root).map(found => found.element)).toEqual(['view retro/light'])
  })
})
