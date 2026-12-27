import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { cn } from './cn'

/** Reads a file of a sibling package. */
const read = (file: string) => readFileSync(path.resolve(process.cwd(), '..', file), 'utf8')

const theme = read('styles/src/tailwind/theme.css')
const utilities = read('styles/src/tailwind/utilities.css')
const widgetUtilities = read('ui-react/src/widgets/tailwind.css')

/** The names a Tailwind theme namespace declares: `footnote` for `--text-footnote`. */
function themeNames(namespace: string): string[] {
  const names = [...theme.matchAll(new RegExp(`^\\s*--${namespace}-([a-z0-9-]+):`, 'gm'))]
  return [...new Set(names.map(([, name = '']) => name))].filter(name => !name.includes('--'))
}

/** The `@utility` names of a stylesheet that start with a prefix. */
function utilityNames(css: string, prefix: string): string[] {
  return [...css.matchAll(/^@utility ([a-z0-9-]+?)(?:-\*)? \{/gm)]
    .map(([, name = '']) => name)
    .filter(name => name.startsWith(prefix))
}

describe('cn', () => {
  it.each(themeNames('text'))('reads text-%s as a size, not a colour', name => {
    expect(cn('text-muted-foreground', `text-${name}`)).toBe(`text-muted-foreground text-${name}`)
    expect(cn(`text-${name}`, 'text-muted-foreground')).toBe(`text-${name} text-muted-foreground`)
    expect(cn('text-[13px]', `text-${name}`)).toBe(`text-${name}`)
  })

  it.each(themeNames('spacing'))('lets the %s spacing step replace another', name => {
    for (const utility of ['gap', 'p', 'px', 'mt', 'space-y']) {
      expect(cn(`${utility}-4`, `${utility}-${name}`)).toBe(`${utility}-${name}`)
      expect(cn(`${utility}-${name}`, `${utility}-4`)).toBe(`${utility}-4`)
    }
  })

  it.each(themeNames('radius'))('lets rounded-%s replace another radius', name => {
    expect(cn('rounded-[3px]', `rounded-${name}`)).toBe(`rounded-${name}`)
  })

  it.each([
    ...utilityNames(utilities, 'z-').map(name => ['z-[1]', name]),
    ...utilityNames(utilities, 'shadow-').map(name => ['shadow-md', name]),
    ...utilityNames(utilities, 'duration-').map(name => ['duration-[7ms]', name]),
    ...utilityNames(utilities, 'ease-').map(name => ['ease-linear', name]),
  ])('replaces %s with %s', (before, name) => {
    expect(cn(before, name)).toBe(name)
  })

  it.each(utilityNames(widgetUtilities, '').filter(name => !name.startsWith('text-')))(
    'lets a later %s-* widget unit win',
    name => {
      const utility = name.replace(/-wu$/, '')
      expect(cn(`${utility}-[3px]`, `${name}-6`)).toBe(`${name}-6`)
      expect(cn(`${name}-6`, `${name}-8`)).toBe(`${name}-8`)
    }
  )

  it('keeps a colour beside a widget-unit size', () => {
    expect(cn('text-muted-foreground', 'text-wu-14/12')).toBe('text-muted-foreground text-wu-14/12')
    expect(cn('text-wu-14/12', 'text-foreground')).toBe('text-wu-14/12 text-foreground')
    expect(cn('text-wu-14/12', 'text-wu-10')).toBe('text-wu-10')
  })
})
