import type { Theme } from '@atom63/ui-foundation'

/**
 * DS-native personalization model.
 *
 * Every axis is a discrete union except surfaceTint (a 0–100 continuous token).
 * The controller applies these as `data-a63-*` attributes + `--a63-surface-tint`
 * — never inline `--primary`/`--surface-*` (that shadows the semantic layer).
 */

export type ColorMode = 'light' | 'dark' | 'system'
/** A theme folder's id in packages/design/tokens/themes (the generated registry). */
export type ThemeId = Theme
/** `system` is the look of the chosen system (`os`), and follows it when it changes. */
export type ThemeChoice = ThemeId | 'system'
export type BrandId = 'auto' | 'blue' | 'orange' | 'green' | 'pink' | 'violet' | 'rose'
export type SurfaceId = 'gray' | 'mauve' | 'slate' | 'sage' | 'olive' | 'sand'
export type TypeScale = 'compact' | 'normal' | 'comfortable' | 'large'
/** `theme` follows the theme's own corners; any other value wins over them. */
export type RadiusScale = 'theme' | 'none' | 'subtle' | 'default' | 'round'
export type PanelMaterial = 'solid' | 'translucent'
/** `theme` follows the theme's own faces; any other value wins over them. */
export type FontFamily = 'theme' | 'sans' | 'serif' | 'mono' | 'pixel'
export type OsSystem = 'macos' | 'windows'
/** `auto` is the system of the visitor's own computer, until they pick one. */
export type OsChoice = OsSystem | 'auto'
export type IconTheme = 'realistic' | 'color' | 'neutral' | 'primary'

export interface PersonalizationState {
  mode: ColorMode
  theme: ThemeChoice
  brand: BrandId
  surface: SurfaceId
  /** 0–100; bends the neutral surfaces toward the brand hue. */
  surfaceTint: number
  typeScale: TypeScale
  radius: RadiusScale
  /** Panel and overlay fills: solid (the default when left out) or translucent. */
  panel?: PanelMaterial
  font: FontFamily
  os: OsChoice
  iconTheme: IconTheme
  /** Wallpaper id (consumer-defined catalog); null = none. Feeds the auto brand. */
  wallpaper: string | null
}

export interface PersonalizationOption<T extends string = string> {
  id: T
  /** Display label for the option (matches the axis value id spelling). */
  name: string
  description?: string
}

export interface PersonalizationController {
  state: PersonalizationState
  setMode: (mode: ColorMode) => void
  setTheme: (theme: ThemeChoice) => void
  setBrand: (brand: BrandId) => void
  setSurface: (surface: SurfaceId) => void
  setSurfaceTint: (surfaceTint: number) => void
  setTypeScale: (typeScale: TypeScale) => void
  setRadius: (radius: RadiusScale) => void
  /** Optional, so a controller written before the panel axis still type-checks; the appearance panel shows the Panels section only when it is there. */
  setPanel?: (panel: PanelMaterial) => void
  setFont: (font: FontFamily) => void
  setOs: (os: OsChoice) => void
  setIconTheme: (iconTheme: IconTheme) => void
  setWallpaper: (wallpaper: string | null) => void
  update: (partial: Partial<PersonalizationState>) => void
  reset: () => void
}

/**
 * Light/dark mode PROVIDER contract. Relocated from @atom63/theme with
 * `createThemeProvider` — the DS mode context factory. `ThemeMode` is the
 * provider's spelling of `ColorMode` (identical union), kept as an alias so the
 * provider and its consumers read naturally.
 */
export type ThemeMode = ColorMode
export type ThemeModeOption = ColorMode

export type CreateThemeProviderOptions = {
  /** localStorage key (unique per product: `theme`, `ds-theme`, `vf-theme`, …) */
  storageKey: string
  defaultTheme?: ThemeMode
  /** Allowed stored values; omit `system` for docs-style binary themes */
  modes?: ThemeModeOption[]
  /** Cross-fade via View Transitions API when available */
  viewTransition?: boolean
}

export type ThemeContextValue = {
  theme: ThemeMode
  setTheme: (theme: ThemeMode) => void
  /** Flip light ↔ dark (ignores system as a target) */
  toggleTheme: () => void
  /** Alias for `toggleTheme` (design-system layout) */
  toggle: () => void
  isDark: boolean
  isLight: boolean
  isSystem: boolean
  isChanging: boolean
  disableTransitions: () => void
}
