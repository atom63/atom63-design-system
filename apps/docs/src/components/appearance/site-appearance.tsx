import {
  type PersonalizationController,
  type PersonalizationState,
  applyPersonalization,
  themeChoice,
  withColorNames,
} from '@atom63/ui-react/theme'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useTheme } from '../../theme'

const STORAGE_KEY = 'ds-appearance'
/** Saved beside the state. Without it, a stored `default` radius was only the old first value. */
const STORED_VERSION = 1

/** Non-mode personalization axes owned here (mode lives in the theme context). */
export type SiteAppearance = Omit<PersonalizationState, 'mode'>

export const DEFAULT_SITE_APPEARANCE: SiteAppearance = {
  theme: 'modern',
  brand: 'blue',
  surface: 'gray',
  surfaceTint: 0,
  typeScale: 'normal',
  radius: 'theme',
  panel: 'solid',
  font: 'theme',
  os: 'auto',
  iconTheme: 'color',
  wallpaper: null,
}

export function readStoredAppearance(): SiteAppearance {
  if (typeof window === 'undefined') {
    return DEFAULT_SITE_APPEARANCE
  }
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return DEFAULT_SITE_APPEARANCE
    }
    const saved = JSON.parse(stored) as Partial<SiteAppearance> & { version?: number }
    const { version, ...axes } = saved
    if (version === undefined && axes.radius === 'default') axes.radius = 'theme'
    // withColorNames reads an old brand or surface id (b2, n3) as its color name.
    const named = withColorNames({
      ...DEFAULT_SITE_APPEARANCE,
      ...axes,
      // The site offers no System control, so a saved system was only the old default.
      os: DEFAULT_SITE_APPEARANCE.os,
    })
    const appearance = { ...named, theme: themeChoice(named) }
    // The docs site has no wallpaper, so it does not offer the Auto primary; an
    // Auto saved by an older visit falls back to the default brand.
    return appearance.brand === 'auto'
      ? { ...appearance, brand: DEFAULT_SITE_APPEARANCE.brand }
      : appearance
  } catch {
    return DEFAULT_SITE_APPEARANCE
  }
}

type SiteAppearanceValue = {
  controller: PersonalizationController
  /** True once the stored appearance has been read, after hydration. */
  hydrated: boolean
}

const SiteAppearanceContext = createContext<SiteAppearanceValue | null>(null)

/**
 * The docs site's own appearance: one state that the header's Appearance menu
 * and the landing page's theme code both read and change, stamped on <html>.
 */
export function SiteAppearanceProvider({ children }: { children: ReactNode }) {
  const { setTheme, theme: mode } = useTheme()
  const [appearance, setAppearance] = useState(readStoredAppearance)
  const [hydrated, setHydrated] = useState(false)

  const state = useMemo<PersonalizationState>(() => ({ ...appearance, mode }), [appearance, mode])

  useEffect(() => {
    setHydrated(true)
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...appearance, version: STORED_VERSION })
      )
    } catch {
      // Ignore persistence failures.
    }
    applyPersonalization(state)
  }, [appearance, state])

  const patch = useCallback((next: Partial<SiteAppearance>) => {
    setAppearance(current => ({ ...current, ...next }))
  }, [])

  const controller = useMemo<PersonalizationController>(
    () => ({
      state,
      setMode: nextMode => setTheme(nextMode),
      setTheme: nextTheme => patch({ theme: nextTheme }),
      setBrand: brand => patch({ brand }),
      setSurface: surface => patch({ surface }),
      setSurfaceTint: surfaceTint => patch({ surfaceTint }),
      setTypeScale: typeScale => patch({ typeScale }),
      setRadius: radius => patch({ radius }),
      setPanel: panel => patch({ panel }),
      setFont: font => patch({ font }),
      setOs: os => patch({ os }),
      setIconTheme: iconTheme => patch({ iconTheme }),
      setWallpaper: wallpaper => patch({ wallpaper }),
      update: partial => {
        const { mode: nextMode, ...rest } = partial
        if (nextMode !== undefined) {
          setTheme(nextMode)
        }
        patch(rest)
      },
      reset: () => setAppearance(DEFAULT_SITE_APPEARANCE),
    }),
    [patch, setTheme, state]
  )

  const value = useMemo(() => ({ controller, hydrated }), [controller, hydrated])

  return <SiteAppearanceContext.Provider value={value}>{children}</SiteAppearanceContext.Provider>
}

export function useSiteAppearance(): SiteAppearanceValue {
  const value = useContext(SiteAppearanceContext)
  if (!value) {
    throw new Error('useSiteAppearance must be used inside SiteAppearanceProvider')
  }
  return value
}
