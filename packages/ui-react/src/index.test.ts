import { describe, expect, it } from 'vitest'

import * as api from './index'

describe('@atom63/ui-react public barrel', () => {
  it('exports the component renderers and provider', () => {
    expect(api.Button).toBeTypeOf('function')
    expect(api.Input).toBeTypeOf('function')
    expect(api.Switch).toBeTypeOf('function')
    expect(api.InputGroup).toBeTypeOf('function')
    expect(api.InputGroupAddon).toBeTypeOf('function')
    expect(api.InputGroupButton).toBeTypeOf('function')
    expect(api.InputGroupInput).toBeTypeOf('function')
    expect(api.InputGroupText).toBeTypeOf('function')
    expect(api.UIProvider).toBeTypeOf('function')
    expect(api.Atom63Theme).toBeTypeOf('function')
    expect(api.useUIEnvironment).toBeTypeOf('function')
    expect(api.Kbd).toBeTypeOf('function')
    expect(api.KbdGroup).toBeTypeOf('function')
    expect(api.Toggle).toBeTypeOf('function')
    expect(api.SegmentedControl).toBeTypeOf('function')
    expect(api.ToggleGroup).toBeTypeOf('function')
    expect(api.ToggleGroupItem).toBeTypeOf('function')
    expect(api.ToggleGroupSeparator).toBeTypeOf('function')
    expect(api.Select).toBeDefined()
    expect(api.SelectTrigger).toBeTypeOf('function')
    expect(api.SelectValue).toBeTypeOf('function')
    expect(api.SelectContent).toBeTypeOf('function')
    expect(api.SelectItem).toBeTypeOf('function')
  })

  it('exports each part under one name', () => {
    const names = new Map<unknown, string[]>()
    for (const [name, value] of Object.entries(api)) {
      if (typeof value !== 'function' || !/^[A-Z][a-z]/.test(name)) continue
      // A handle is Base UI's own function: the command palette opens as a dialog.
      if (name.endsWith('CreateHandle')) continue
      names.set(value, [...(names.get(value) ?? []), name])
    }
    expect([...names.values()].filter(same => same.length > 1)).toEqual([])
  })
})
