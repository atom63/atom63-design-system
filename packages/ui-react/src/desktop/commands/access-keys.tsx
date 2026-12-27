'use client'

import * as React from 'react'

import type { AppMenuItem } from './commands'

interface AccessKeys {
  /** Whether the chosen system has them. */
  enabled: boolean
  /** Whether the letters are underlined: Windows hides the lines until Alt is pressed. */
  shown: boolean
  /** Runs a chosen command. */
  choose: (run: () => void) => void
}

export const AccessKeysContext = React.createContext<AccessKeys>({
  choose: run => run(),
  enabled: false,
  shown: false,
})

interface Labelled {
  id: string
  label: string
  accessKey?: string
}

const KEY = /^[a-z0-9]$/

const initials = (label: string): string[] =>
  label
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .map(word => word.charAt(0))

/** One letter for each menu of a bar or row of a menu, by id. The caller's own come first, then no letter is given twice. */
export function assignAccessKeys(
  items: readonly (Labelled | 'separator')[]
): ReadonlyMap<string, string> {
  const labelled = items.filter(item => item !== 'separator')
  const keys = new Map<string, string>()
  for (const { accessKey, id } of labelled) {
    const key = accessKey?.toLowerCase()
    if (key !== undefined && KEY.test(key)) keys.set(id, key)
  }
  const taken = new Set(keys.values())
  // The first letter of a word is what a person looks for, so every label tries those before any
  // takes one from inside a word.
  for (const letters of [initials, (label: string) => [...label.toLowerCase()]]) {
    for (const { id, label } of labelled) {
      if (keys.has(id)) continue
      const key = letters(label).find(letter => KEY.test(letter) && !taken.has(letter))
      if (key === undefined) continue
      keys.set(id, key)
      taken.add(key)
    }
  }
  return keys
}

const NO_KEYS: ReadonlyMap<string, string> = new Map()

/** `assignAccessKeys` where the chosen system has them, and none elsewhere. */
export function useAccessKeys(items: readonly AppMenuItem[]): ReadonlyMap<string, string> {
  const { enabled } = React.useContext(AccessKeysContext)
  return React.useMemo(() => (enabled ? assignAccessKeys(items) : NO_KEYS), [enabled, items])
}

/** The letter or digit pressed. Option types another character and some layouts no Latin ones, so those go by the key's place. */
export function pressedAccessKey(event: Pick<KeyboardEvent, 'code' | 'key'>): string | undefined {
  const typed = event.key.toLowerCase()
  if (KEY.test(typed)) return typed
  if (/^[\x20-\x7e]$/.test(typed) && !/^Digit/.test(event.code)) return undefined
  return /^(?:Key|Digit)([A-Z\d])$/.exec(event.code)?.[1]?.toLowerCase()
}

/** A label with its letter underlined, or after it in brackets when it is not one of the label's: `文件(F)`. */
export function AccessLabel({
  letter,
  label,
}: {
  letter: string | undefined
  label: string
}): React.ReactNode {
  const { shown } = React.useContext(AccessKeysContext)
  if (letter === undefined) return label
  let text = label
  let at = text.toLowerCase().indexOf(letter)
  // The letter that starts a word reads better than the same one inside an earlier word.
  const word = new RegExp(`(?<![\\p{L}\\p{N}])${letter}`, 'iu').exec(text)
  if (word) at = word.index
  if (at === -1) {
    const [, name = label, dots = ''] = /^(.*?)(…|\.{3})?$/.exec(label) ?? []
    text = `${name}(${letter.toUpperCase()})${dots}`
    at = name.length + 1
  }
  if (!shown) return text
  // One element, or a row that spaces its children would space the parts of the word.
  return (
    <span>
      {text.slice(0, at)}
      <u>{text.charAt(at)}</u>
      {text.slice(at + 1)}
    </span>
  )
}
