'use client'

import {
  type Brand,
  type Density,
  type DesignLanguage,
  type Mode,
  type OsSystem,
  type PointerInput,
  type Surface,
  type Theme,
  type UIEnvironment,
} from '@atom63/ui-foundation'
import { DirectionProvider } from '@base-ui/react/direction-provider'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import * as React from 'react'

import type { FormFactor } from './atom63-theme'
import { UIEnvironmentContext } from './environment-context'
import { type UILabels, UILabelsContext } from './labels'
import { cn } from './lib/cn'
import { useHostScrollbars } from './lib/use-host-scrollbars'

const DARK_QUERY = '(prefers-color-scheme: dark)'

function subscribeToColorScheme(onChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
  const query = window.matchMedia(DARK_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const prefersDark = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia(DARK_QUERY).matches

/* The OS colour scheme, kept current. The server render and hydration read
   light, then the client corrects it, so the markup still matches. */
const subscribeToNothing = (): (() => void) => () => {}

function usePrefersDark(enabled: boolean): boolean {
  return React.useSyncExternalStore(
    enabled ? subscribeToColorScheme : subscribeToNothing,
    enabled ? prefersDark : () => false,
    () => false
  )
}

export interface UIProviderProps extends useRender.ComponentProps<'div'>, Partial<UIEnvironment> {
  /**
   * Text direction for this scope. Sets the `dir` attribute, and with `ltr` or
   * `rtl` also tells the Base UI parts inside (Slider drag and arrow keys,
   * RadioGroup, Tabs, Menu) which way is forward. Set `dir="rtl"` here rather
   * than only on `<html>`, or those parts keep stepping left-to-right.
   */
  dir?: 'ltr' | 'rtl' | 'auto'
  /**
   * `phone` stamps `data-a63-form-factor="phone"`: phone type steps and control sizing for this
   * scope, without AppView's layout or scrolling. Portaled overlays render outside the scope, so
   * a phone-only app sets the attribute on `<html>` too.
   */
  formFactor?: FormFactor
  /**
   * Translations of the words components add on their own (close buttons, hidden text,
   * carousel and pagination names). Merged over the nearest ancestor's, so a nested scope
   * can change a few.
   */
  labels?: Partial<UILabels>
}

export function UIProvider({
  brand,
  className,
  density,
  designLanguage,
  dir,
  formFactor,
  input,
  labels,
  mode,
  os,
  render,
  surface,
  theme,
  ...props
}: UIProviderProps): React.ReactElement {
  useHostScrollbars()
  // Inherit un-passed dimensions from the nearest ancestor scope instead of
  // resetting them to defaults, so root/personalization theming (e.g. brand)
  // cascades through nested providers. A provider only stamps the data-a63-*
  // attributes for the dimensions explicitly set on it — the rest inherit via
  // the CSS cascade.
  const parent = React.useContext(UIEnvironmentContext)
  const environment = React.useMemo(
    () =>
      ({
        brand: brand ?? parent.brand,
        density: density ?? parent.density,
        designLanguage: designLanguage ?? parent.designLanguage,
        input: input ?? parent.input,
        mode: mode ?? parent.mode,
        os: os ?? parent.os,
        surface: surface ?? parent.surface,
        theme: theme ?? parent.theme,
      }) satisfies UIEnvironment,
    [brand, density, designLanguage, input, mode, os, parent, surface, theme]
  )
  const parentLabels = React.useContext(UILabelsContext)
  const mergedLabels = React.useMemo(
    () => (labels ? { ...parentLabels, ...labels } : parentLabels),
    [labels, parentLabels]
  )
  const systemDark = usePrefersDark(mode === 'system')
  // `system` follows the OS preference, so the scope stamps the mode it resolves to.
  const resolvedMode = mode === 'system' ? (systemDark ? 'dark' : 'light') : mode
  const defaultProps = {
    className: cn('a63-UIProvider', className),
    ...(brand !== undefined && { 'data-a63-brand': brand }),
    ...(density !== undefined && { 'data-a63-density': density }),
    ...(designLanguage !== undefined && { 'data-a63-design-language': designLanguage }),
    ...(input !== undefined && { 'data-a63-input': input }),
    ...(mode !== undefined && { 'data-a63-mode': resolvedMode }),
    ...(os !== undefined && { 'data-a63-os': os }),
    ...(surface !== undefined && { 'data-a63-surface': surface }),
    ...(theme !== undefined && { 'data-a63-theme': theme }),
    ...(dir !== undefined && { dir }),
    ...(formFactor !== undefined && { 'data-a63-form-factor': formFactor }),
  }

  const element = useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(defaultProps, props),
    render,
  })

  return (
    <UIEnvironmentContext.Provider value={environment}>
      <UILabelsContext.Provider value={mergedLabels}>
        {dir === 'ltr' || dir === 'rtl' ? (
          <DirectionProvider direction={dir}>{element}</DirectionProvider>
        ) : (
          element
        )}
      </UILabelsContext.Provider>
    </UIEnvironmentContext.Provider>
  )
}

export function useUIEnvironment() {
  return React.useContext(UIEnvironmentContext)
}

export type {
  Brand,
  Density,
  DesignLanguage,
  Mode,
  OsSystem,
  PointerInput,
  Surface,
  Theme,
  UIEnvironment,
}
