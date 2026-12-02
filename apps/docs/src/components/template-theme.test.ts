import { describe, expect, it } from 'vitest'
import { requestedTheme } from './blocks/template-preview-frame'
import { themePresetCode } from './template-gallery'

describe('block preview themes', () => {
  it('reads a bundled theme from the preview query', () => {
    expect(requestedTheme('?theme=aqua')).toBe('aqua')
    expect(requestedTheme('?theme=unknown')).toBeNull()
    expect(requestedTheme('')).toBeNull()
  })

  it('writes the attribute that applies a theme', () => {
    expect(themePresetCode('retro')).toBe('<html data-a63-theme="retro">')
  })
})
