import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  inspectKind,
  parseCatalogUsage,
  readComponentPlatforms,
  readComponentTokens,
  recipeTokens,
} from './component-platforms'

const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')

describe('component platforms', () => {
  it('reads the iOS catalog usage snippets, unescaping Swift string literals', () => {
    const source = `
  var usage: String {
    switch self {
    case .button:
      "AtomButton(\\"Save\\", variant: .primary) {\\n  save()\\n}"
    case .slider:
      "Slider(value: $v)\\n  .accessibilityValue(\\"\\\\(Int(v))\\")"
    }
  }

  var searchText: String {
    case .button: "not usage"
  }`
    expect(parseCatalogUsage(source)).toEqual({
      button: 'AtomButton("Save", variant: .primary) {\n  save()\n}',
      slider: 'Slider(value: $v)\n  .accessibilityValue("\\(Int(v))")',
    })
  })

  it('lists the public tokens a recipe reads once, in first-use order', () => {
    const css =
      '.a { color: var(--a63-text-primary); padding: var( --a63-space-2 ); }\n.b { color: var(--a63-text-primary, var(--a63-text-secondary)); --local: 1px; }'
    expect(recipeTokens(css)).toEqual([
      '--a63-text-primary',
      '--a63-space-2',
      '--a63-text-secondary',
    ])
  })

  it('gives Button its SwiftUI renderer, catalog snippet and Figma variables', async () => {
    const platforms = await readComponentPlatforms(workspaceRoot)
    const button = platforms.button
    expect(button?.swiftUI?.renderer).toBe('AtomButton')
    expect(button?.swiftUI?.usage).toContain('AtomButton(')
    expect(button?.swiftUI?.accessibilityOutcomes).toContain('exposes-label')
    expect(button?.figma.variables.length).toBeGreaterThan(0)
    for (const variable of button?.figma.variables ?? []) {
      expect(variable.token).toMatch(/^--a63-/)
      expect(variable.collection).not.toBe('')
    }
  })

  it('finds a snippet for every component whose contract names an iOS catalog item', async () => {
    const platforms = await readComponentPlatforms(workspaceRoot)
    const missing = Object.entries(platforms)
      .filter(([, platform]) => platform.swiftUI && !platform.swiftUI.usage)
      .map(([slug]) => slug)
    expect(missing).toEqual([])
  })

  it('lists accessibility outcomes for every component with a SwiftUI renderer', async () => {
    const platforms = await readComponentPlatforms(workspaceRoot)
    const missing = Object.entries(platforms)
      .filter(
        ([, platform]) => platform.swiftUI && platform.swiftUI.accessibilityOutcomes.length === 0
      )
      .map(([slug]) => slug)
    expect(missing).toEqual([])
  })

  it('classifies tokens by the computed property they can be matched against', () => {
    expect(inspectKind('--a63-text-primary', 'color')).toBe('color')
    expect(inspectKind('--a63-control-height-md', 'dimension')).toBe('size')
    expect(inspectKind('--a63-control-font-size-md', 'typography')).toBe('font-size')
    expect(inspectKind('--a63-control-font-weight', 'typography')).toBe('font-weight')
    expect(inspectKind('--a63-control-feedback-ease', 'motion')).toBeNull()
  })

  it('lists the typed recipe tokens and the public tokens for the inspector', async () => {
    const tokens = await readComponentTokens(workspaceRoot)
    expect(tokens.components.button).toContain('--a63-action-neutral')
    expect(tokens.public).toContain('--a63-text-primary')
    for (const token of [...tokens.public, ...Object.values(tokens.components).flat()]) {
      expect(tokens.kinds[token]).toBeDefined()
    }
  })
})
