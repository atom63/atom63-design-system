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
/**
 * Saved beside the state. Without it, a stored `default` radius was only the old first value; before
 * 2 the site had no System control, so a saved system was only the old default.
 */
const STORED_VERSION = 2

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
      ...((version ?? 0) < 2 && { os: DEFAULT_SITE_APPEARANCE.os }),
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
  /** True when nothing was saved before this visit: the person has not been here yet. */
  isFirstVisit: boolean
  /**
   * Shows a look or system without saving it, until the next real choice, which keeps what is on
   * screen. The homepage's opening uses it.
   */
  preview: (next: Partial<SiteAppearance> | null) => void
}

const SiteAppearanceContext = createContext<SiteAppearanceValue | null>(null)

function hasStoredAppearance(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(STORAGE_KEY) !== null
  } catch {
    return false
  }
}

/**
 * The docs site's own appearance: one state that the header's Appearance menu
 * and the landing page's theme code both read and change, stamped on <html>.
 */
export function SiteAppearanceProvider({ children }: { children: ReactNode }) {
  const { setTheme, theme: mode } = useTheme()
  const [isFirstVisit] = useState(() => !hasStoredAppearance())
  const [{ appearance, previewed }, setAppearance] = useState<{
    appearance: SiteAppearance
    previewed: Partial<SiteAppearance> | null
  }>(() => ({ appearance: readStoredAppearance(), previewed: null }))
  const [hydrated, setHydrated] = useState(false)

  const state = useMemo<PersonalizationState>(
    () => ({ ...appearance, ...previewed, mode }),
    [appearance, mode, previewed]
  )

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
    setAppearance(current => ({
      appearance: { ...current.appearance, ...current.previewed, ...next },
      previewed: null,
    }))
  }, [])

  const preview = useCallback((next: Partial<SiteAppearance> | null) => {
    setAppearance(current => ({
      ...current,
      previewed: next && { ...current.previewed, ...next },
    }))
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
      reset: () => setAppearance({ appearance: DEFAULT_SITE_APPEARANCE, previewed: null }),
    }),
    [patch, setTheme, state]
  )

  const value = useMemo(
    () => ({ controller, hydrated, isFirstVisit, preview }),
    [controller, hydrated, isFirstVisit, preview]
  )

  return <SiteAppearanceContext.Provider value={value}>{children}</SiteAppearanceContext.Provider>
}

export function useSiteAppearance(): SiteAppearanceValue {
  const value = useContext(SiteAppearanceContext)
  if (!value) {
    throw new Error('useSiteAppearance must be used inside SiteAppearanceProvider')
  }
  return value
}
