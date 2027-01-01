import { themeRegistry } from '@atom63/ui-foundation'

import { isSystemLook } from './resolve-system'
import type {
  BrandId,
  ColorMode,
  FontFamily,
  IconTheme,
  OsSystem,
  PanelMaterial,
  PersonalizationOption,
  RadiusScale,
  SurfaceId,
  ThemeChoice,
  ThemeId,
  TypeScale,
} from './types'

export const MODE_OPTIONS = [
  { id: 'light', name: 'Light' },
  { id: 'dark', name: 'Dark' },
  { id: 'system', name: 'Auto' },
] as const satisfies readonly PersonalizationOption<ColorMode>[]

/** One option per theme folder, named by its theme.json (the generated registry), the default first. */
export const THEME_OPTIONS: readonly PersonalizationOption<ThemeId>[] = themeRegistry.map(
  ({ id, name }) => ({ id, name })
)

/**
 * What a person picks a theme from. The system and the theme are two choices, so the looks named
 * after a system are one entry, `Match system`, and every other theme goes with either system.
 */
export const THEME_CHOICES: readonly PersonalizationOption<ThemeChoice>[] = [
  { id: 'system', name: 'Match system' },
  ...THEME_OPTIONS.filter(({ id }) => !isSystemLook(id)),
]

export const BRAND_OPTIONS = [
  { id: 'auto', name: 'Auto' },
  { id: 'blue', name: 'Blue' },
  { id: 'orange', name: 'Orange' },
  { id: 'green', name: 'Green' },
  { id: 'pink', name: 'Pink' },
  { id: 'violet', name: 'Violet' },
  { id: 'rose', name: 'Rose' },
] as const satisfies readonly PersonalizationOption<BrandId>[]

export const SURFACE_OPTIONS = [
  { id: 'gray', name: 'Gray' },
  { id: 'mauve', name: 'Mauve' },
  { id: 'slate', name: 'Slate' },
  { id: 'sage', name: 'Sage' },
  { id: 'olive', name: 'Olive' },
  { id: 'sand', name: 'Sand' },
] as const satisfies readonly PersonalizationOption<SurfaceId>[]

export const TYPE_SCALE_OPTIONS = [
  { id: 'compact', name: 'Compact' },
  { id: 'normal', name: 'Normal' },
  { id: 'comfortable', name: 'Comfortable' },
  { id: 'large', name: 'Large' },
] as const satisfies readonly PersonalizationOption<TypeScale>[]

export const RADIUS_OPTIONS = [
  { id: 'theme', name: 'Theme' },
  { id: 'none', name: 'None' },
  { id: 'subtle', name: 'Subtle' },
  { id: 'default', name: 'Normal' },
  { id: 'round', name: 'Round' },
] as const satisfies readonly PersonalizationOption<RadiusScale>[]

export const PANEL_OPTIONS = [
  { id: 'solid', name: 'Solid' },
  { id: 'translucent', name: 'Translucent' },
] as const satisfies readonly PersonalizationOption<PanelMaterial>[]

export const FONT_OPTIONS = [
  { id: 'theme', name: 'Theme' },
  { id: 'sans', name: 'Sans' },
  { id: 'serif', name: 'Serif' },
  { id: 'mono', name: 'Mono' },
  { id: 'pixel', name: 'Pixel' },
] as const satisfies readonly PersonalizationOption<FontFamily>[]

export const OS_OPTIONS = [
  { id: 'macos', name: 'macOS' },
  { id: 'windows', name: 'Windows' },
] as const satisfies readonly PersonalizationOption<OsSystem>[]

export const ICON_THEME_OPTIONS = [
  { id: 'realistic', name: 'HD' },
  { id: 'color', name: 'Color' },
  { id: 'neutral', name: 'Mono' },
  { id: 'primary', name: 'Primary' },
] as const satisfies readonly PersonalizationOption<IconTheme>[]
