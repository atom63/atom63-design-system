import {
  BRAND_OPTIONS,
  FONT_OPTIONS,
  ICON_THEME_OPTIONS,
  MODE_OPTIONS,
  OS_OPTIONS,
  PANEL_OPTIONS,
  RADIUS_OPTIONS,
  SURFACE_OPTIONS,
  THEME_OPTIONS,
  TYPE_SCALE_OPTIONS,
} from './options'
import type { BrandId, PersonalizationState, SurfaceId } from './types'

const ids = <T extends string>(options: readonly { id: T }[]): readonly T[] =>
  Object.freeze(options.map(option => option.id))

/**
 * Every value each personalization axis accepts, in display order. Use it to
 * validate a value from a URL, a cookie or a server before applying it, or to
 * build a control of your own.
 */
export const PERSONALIZATION_AXES = Object.freeze({
  mode: ids(MODE_OPTIONS),
  theme: Object.freeze(['system', ...ids(THEME_OPTIONS)] as const),
  brand: ids(BRAND_OPTIONS),
  surface: ids(SURFACE_OPTIONS),
  typeScale: ids(TYPE_SCALE_OPTIONS),
  radius: ids(RADIUS_OPTIONS),
  panel: ids(PANEL_OPTIONS),
  font: ids(FONT_OPTIONS),
  os: Object.freeze(['auto', ...ids(OS_OPTIONS)] as const),
  iconTheme: ids(ICON_THEME_OPTIONS),
})

export type PersonalizationAxis = keyof typeof PERSONALIZATION_AXES

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function pick<T extends string>(allowed: readonly T[], value: unknown, fallback: T): T {
  return allowed.find(id => id === value) ?? fallback
}

/* The ids b1–b6 and n1–n6 that a release before the color names wrote. */
const OLD_BRANDS: Readonly<Record<string, BrandId>> = {
  b1: 'blue',
  b2: 'orange',
  b3: 'green',
  b4: 'pink',
  b5: 'violet',
  b6: 'rose',
}
const OLD_SURFACES: Readonly<Record<string, SurfaceId>> = {
  n1: 'gray',
  n2: 'mauve',
  n3: 'slate',
  n4: 'sage',
  n5: 'olive',
  n6: 'sand',
}

const renamed = (old: Readonly<Record<string, string>>, value: unknown): unknown =>
  (typeof value === 'string' && old[value]) || value

/**
 * Maps the old brand and surface ids (`b1`–`b6`, `n1`–`n6`) in a state to the
 * color names that replaced them, so a value stored before the rename (saved
 * settings, a bookmarked URL) reads as the same palette. The old ids are no
 * longer valid values; call this on state you read from storage yourself.
 */
export function withColorNames<T extends { brand?: string; surface?: string }>(state: T): T {
  const brand = state.brand && OLD_BRANDS[state.brand]
  const surface = state.surface && OLD_SURFACES[state.surface]
  if (!brand && !surface) return state
  return { ...state, ...(brand && { brand }), ...(surface && { surface }) }
}

/**
 * Reads a personalization state from untrusted input (stored JSON, a parsed
 * cookie, a query string object) and keeps only what is valid: each axis must
 * be one of PERSONALIZATION_AXES, `surfaceTint` a number clamped to 0–100, and
 * `wallpaper` a string or null. Anything missing or invalid takes its value
 * from `defaults`, so a value a newer or older release wrote never reaches the
 * page. A string is parsed as JSON first.
 */
export function parsePersonalization(
  input: unknown,
  defaults: PersonalizationState
): PersonalizationState {
  let value = input
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value) as unknown
    } catch {
      return defaults
    }
  }
  if (!isRecord(value)) return defaults

  const tint = value.surfaceTint
  const wallpaper = value.wallpaper
  return {
    mode: pick(PERSONALIZATION_AXES.mode, value.mode, defaults.mode),
    theme: pick(PERSONALIZATION_AXES.theme, value.theme, defaults.theme),
    brand: pick(PERSONALIZATION_AXES.brand, renamed(OLD_BRANDS, value.brand), defaults.brand),
    surface: pick(
      PERSONALIZATION_AXES.surface,
      renamed(OLD_SURFACES, value.surface),
      defaults.surface
    ),
    surfaceTint:
      typeof tint === 'number' && Number.isFinite(tint)
        ? Math.min(100, Math.max(0, tint))
        : defaults.surfaceTint,
    typeScale: pick(PERSONALIZATION_AXES.typeScale, value.typeScale, defaults.typeScale),
    radius: pick(PERSONALIZATION_AXES.radius, value.radius, defaults.radius),
    panel: pick(PERSONALIZATION_AXES.panel, value.panel, defaults.panel ?? 'solid'),
    font: pick(PERSONALIZATION_AXES.font, value.font, defaults.font),
    os: pick(PERSONALIZATION_AXES.os, value.os, defaults.os),
    iconTheme: pick(PERSONALIZATION_AXES.iconTheme, value.iconTheme, defaults.iconTheme),
    wallpaper: typeof wallpaper === 'string' || wallpaper === null ? wallpaper : defaults.wallpaper,
  }
}
