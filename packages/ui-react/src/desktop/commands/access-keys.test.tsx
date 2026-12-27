import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { AccessKeysContext, AccessLabel, assignAccessKeys, pressedAccessKey } from './access-keys'

const named = (...labels: string[]) => labels.map(label => ({ id: label, label }))

describe('assignAccessKeys', () => {
  it('gives each label the first letter of a word, then one from inside it', () => {
    expect([
      ...assignAccessKeys(['separator', ...named('Save', 'Save As', 'Share', 'Sort by Size')]),
    ]).toEqual([
      ['Save', 's'],
      ['Save As', 'a'],
      ['Sort by Size', 'b'],
      ['Share', 'h'],
    ])
  })

  it('keeps the letters the caller chose for them', () => {
    const keys = assignAccessKeys([...named('Exit'), { id: 'x', label: 'Export', accessKey: 'E' }])
    expect(keys.get('x')).toBe('e')
    expect(keys.get('Exit')).toBe('x')
  })

  it('passes over a key that no press can match', () => {
    const keys = assignAccessKeys([{ id: 'help', label: 'Help', accessKey: '?' }])
    expect(keys.get('help')).toBe('h')
  })

  it('leaves out a label with no letter to give', () => {
    expect(assignAccessKeys(named('A', 'A!', '文件')).size).toBe(1)
  })
})

describe('AccessLabel', () => {
  const draw = (label: string, letter: string, shown = true) =>
    render(
      <AccessKeysContext.Provider value={{ choose: run => run(), enabled: true, shown }}>
        <AccessLabel letter={letter} label={label} />
      </AccessKeysContext.Provider>
    ).container

  it('underlines the letter that starts a word before one inside another', () => {
    expect(draw('Paste Special', 's')).toContainHTML('Paste <u>S</u>pecial')
  })

  it('puts a letter the label has not in brackets, before the dots', () => {
    expect(draw('打开…', 'O')).toHaveTextContent('打开(O)…')
    expect(draw('打开…', 'o')).toContainHTML('(<u>O</u>)')
  })

  it('draws the label as it is until Alt is pressed', () => {
    expect(draw('File', 'f', false).innerHTML).toBe('File')
  })
})

describe('pressedAccessKey', () => {
  it.each([
    ['f', 'KeyF', 'f'],
    ['F', 'KeyF', 'f'],
    // Option types another character, a Russian layout another letter, and AZERTY has A where Q is.
    ['ƒ', 'KeyF', 'f'],
    ['а', 'KeyF', 'f'],
    ['a', 'KeyQ', 'a'],
    ['&', 'Digit1', '1'],
    ['Enter', 'Enter', undefined],
    [';', 'KeyM', undefined],
  ])('reads %s on %s as %s', (key, code, letter) => {
    expect(pressedAccessKey({ code, key })).toBe(letter)
  })
})
