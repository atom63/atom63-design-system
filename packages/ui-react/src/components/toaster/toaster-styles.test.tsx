import { act, render, screen } from '@testing-library/react'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { toast } from 'sonner'
import { describe, expect, it } from 'vitest'

import { Toaster } from './toaster'

/*
 * The custom properties the documented install defines: everything reachable
 * through @import from `@atom63/ui-react/styles.css` (src/styles/index.css),
 * which does not include the shadcn compat sheet.
 */
const here = dirname(fileURLToPath(import.meta.url))
const stylesEntry = join(here, '..', '..', 'styles', 'index.css')
const atom63StylesEntry = join(here, '..', '..', '..', '..', 'styles', 'src', 'index.css')

function collectDefinedProperties(file: string, seen = new Set<string>()): Set<string> {
  const defined = new Set<string>()
  if (seen.has(file) || !existsSync(file)) return defined
  seen.add(file)
  const css = readFileSync(file, 'utf8')
  for (const [, name] of css.matchAll(/(--[\w-]+)\s*:/g)) defined.add(name)
  for (const [, target] of css.matchAll(/@import\s+['"]([^'"]+)['"]/g)) {
    const path = target === '@atom63/styles' ? atom63StylesEntry : join(dirname(file), target)
    for (const name of collectDefinedProperties(path, seen)) defined.add(name)
  }
  return defined
}

const documentedProperties = collectDefinedProperties(stylesEntry)

/* The variables a style value reads with no fallback; a var() with a fallback
   (an optional theme lever such as --a63-overlay-radius) may stay unset. */
const requiredReads = (value: string) =>
  [...value.matchAll(/var\((--[\w-]+)\s*(,)?/g)].filter(match => !match[2]).map(match => match[1])
const toasterCss = readFileSync(join(here, 'toaster.css'), 'utf8')
/* Sonner paints a toast's fill, edge, text and corner from these variables; each
   toast sets them from the slots of Toaster's recipe. */
const SONNER_SLOTS = [
  ['--normal-bg', '--toaster-background'],
  ['--normal-border', '--toaster-border'],
  ['--normal-text', '--toaster-foreground'],
  ['--border-radius', '--toaster-radius'],
] as const

describe('Toaster with only the documented styles', () => {
  it('reaches the token stack through the documented entry', () => {
    expect(documentedProperties.has('--a63-surface-overlay')).toBe(true)
    expect(documentedProperties.has('--popover')).toBe(false)
  })

  it.each(['default', 'inverse'] as const)(
    'paints the %s variant from variables @atom63/ui-react/styles.css defines',
    async variant => {
      render(<Toaster variant={variant} />)
      act(() => {
        toast(`Saved (${variant})`, { id: `documented-${variant}` })
      })

      const message = await screen.findByText(`Saved (${variant})`)
      const item = message.closest('[data-sonner-toast]') as HTMLElement
      expect(item).toHaveClass('a63-Toast', `a63-Toast--${variant}`)
      for (const name of requiredReads(item.getAttribute('style') ?? '')) {
        expect(documentedProperties.has(name), `${variant} toast reads ${name}`).toBe(true)
      }
      act(() => toast.dismiss(`documented-${variant}`))
    }
  )

  it('sets the inverse colours and the pill corner on an inverse toast', () => {
    const inverse = toasterCss.match(/\.a63-Toast\.a63-Toast--inverse \{[^}]*\}/)?.[0]
    expect(inverse).toContain('--toaster-background: var(--a63-action-neutral);')
    expect(inverse).toContain('--toaster-foreground: var(--a63-action-neutral-foreground);')
    expect(inverse).toContain('--toaster-radius: min(var(--radius-pill), var(--a63-space-5));')
  })

  it("feeds Sonner's colour and corner variables from the recipe's slots", () => {
    for (const [sonner, slot] of SONNER_SLOTS) {
      expect(toasterCss).toMatch(new RegExp(`\\.a63-Toast \\{[^}]*${sonner}: var\\(${slot}\\)`))
    }
    const recipe = toasterCss.slice(toasterCss.indexOf('── Recipe'))
    for (const name of requiredReads(recipe)) {
      if (name.startsWith('--toaster-')) continue
      expect(documentedProperties.has(name), `toaster.css reads ${name}`).toBe(true)
    }
  })

  it('paints the default toast from the overlay contract', async () => {
    render(<Toaster />)
    act(() => {
      toast('Saved (overlay)', { id: 'documented-overlay' })
    })

    const message = await screen.findByText('Saved (overlay)')
    const item = message.closest('[data-sonner-toast]') as HTMLElement
    const expected = {
      'backdrop-filter': '--a63-overlay-backdrop',
      'background-image': '--a63-overlay-gloss',
      'border-style': '--a63-overlay-border-style',
      'border-width': '--a63-overlay-border-width',
      'box-shadow': '--a63-overlay-shadow',
    }
    for (const [property, token] of Object.entries(expected)) {
      expect(item.style.getPropertyValue(property), property).toContain(token)
    }
    expect(toasterCss).toMatch(/--toaster-radius: var\(--a63-overlay-radius/)
    for (const name of requiredReads(item.getAttribute('style') ?? '')) {
      expect(documentedProperties.has(name), `toast reads ${name}`).toBe(true)
    }
    act(() => toast.dismiss('documented-overlay'))
  })

  it('drops the loader status word once a promise toast settles', async () => {
    render(<Toaster />)
    let settle: (value: string) => void = () => {}
    act(() => {
      toast.promise(new Promise<string>(resolve => (settle = resolve)), {
        id: 'status-promise',
        loading: 'Saving',
        success: 'Saved',
      })
    })
    const item = (await screen.findByText('Saving')).closest('li') as HTMLElement
    expect(item.querySelector('.sonner-loader')).toHaveAttribute('data-visible', 'true')

    await act(async () => settle('ok'))
    await screen.findByText('Saved')
    /* Sonner keeps the faded loader in the DOM beside the success icon; the
       recipe hides its status word so it is not read as "Loading: Success:". */
    const loaderWord = item.querySelector('.sonner-loader[data-visible="false"] .a63-Toast-status')
    expect(loaderWord).toHaveTextContent('Loading:')
    const css = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'toaster.css'), 'utf8')
    expect(css).toMatch(
      /\.sonner-loader\[data-visible='false'\] \.a63-Toast-status\s*\{\s*display: none;/
    )
    act(() => toast.dismiss('status-promise'))
  })
})
