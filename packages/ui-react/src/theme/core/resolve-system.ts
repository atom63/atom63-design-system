import type { OsChoice, OsSystem, PersonalizationState, ThemeChoice, ThemeId } from './types'

/**
 * The systems, written here because importing `osSystems` brings the platform data into what an
 * app loads first. The type keeps it whole, and a test compares it with `osSystems`.
 */
const SYSTEM_LOOKS: Record<OsSystem, true> = { macos: true, windows: true }

/** Whether a theme is a system's own look (`macos`, `windows`) rather than one that goes with any system. */
export function isSystemLook(theme: ThemeChoice): theme is OsSystem {
  return theme in SYSTEM_LOOKS
}

/**
 * The system a choice stands for. `auto` is the visitor's own: Windows on a Windows PC, macOS on
 * everything else, phones and the server included.
 */
export function resolveOs(os: OsChoice): OsSystem {
  if (os !== 'auto') return os
  return /\bWindows NT\b/.test(globalThis.navigator?.userAgent ?? '') ? 'windows' : 'macos'
}

/** The theme a state is drawn in: `system` is the look of its system. */
export function resolveTheme({ os, theme }: Pick<PersonalizationState, 'os' | 'theme'>): ThemeId {
  return theme === 'system' ? resolveOs(os) : theme
}

/**
 * The theme a person sees as chosen: their own system's look is `system`, also where it was saved
 * by name. The other system's look keeps its name.
 */
export function themeChoice({
  os,
  theme,
}: Pick<PersonalizationState, 'os' | 'theme'>): ThemeChoice {
  return theme === resolveOs(os) ? 'system' : theme
}
