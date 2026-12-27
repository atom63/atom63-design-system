import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { UIEnvironmentContext } from '../../environment-context'
import { applyPersonalization } from '../core/apply-personalization'
import { parsePersonalization } from '../core/parse-personalization'
import {
  AUTO_FALLBACK_COLOR,
  applyAutoColorRamp,
  clearAutoColorRamp,
  extractDominantColor,
} from '../core/auto-primary'
import type {
  BrandId,
  ColorMode,
  FontFamily,
  IconTheme,
  OsSystem,
  PanelMaterial,
  PersonalizationController,
  PersonalizationState,
  RadiusScale,
  SurfaceId,
  ThemeId,
  TypeScale,
} from '../core/types'

export interface CreatePersonalizationControllerOptions {
  storageKey: string
  defaultState: PersonalizationState
  /**
   * Resolve the active wallpaper to an image URL for the `auto` brand's color
   * extraction. Injected by the consumer so the DS ships no wallpaper assets.
   */
  resolveWallpaperSrc?: (wallpaper: string | null, isDark: boolean) => string | null | undefined
}

/**
 * Written beside the stored state once the app's own default radius is `theme`.
 * Without it, a stored `default` was only the first radius nobody picked, so it
 * follows the theme; a `default` stored with it is the user's choice and stays.
 * An app that still defaults to another radius reads and writes as before, so it
 * can move to `theme` in any later release.
 */
const STORED_VERSION = 1

const subscribeToNothing = (): (() => void) => () => {}

const followsTheme = (defaultState: PersonalizationState) => defaultState.radius === 'theme'

function followThemeRadius(stored: string, defaultState: PersonalizationState): unknown {
  const saved = JSON.parse(stored) as (Partial<PersonalizationState> & { version?: number }) | null
  return followsTheme(defaultState) &&
    saved &&
    saved.version === undefined &&
    saved.radius === 'default'
    ? { ...saved, radius: 'theme' }
    : saved
}

function readStoredState(
  storageKey: string,
  defaultState: PersonalizationState
): PersonalizationState {
  if (typeof window === 'undefined') {
    return defaultState
  }
  try {
    const stored = window.localStorage.getItem(storageKey)
    if (!stored) {
      return defaultState
    }
    return parsePersonalization(followThemeRadius(stored, defaultState), defaultState)
  } catch {
    return defaultState
  }
}

export function createPersonalizationController({
  storageKey,
  defaultState,
  resolveWallpaperSrc,
}: CreatePersonalizationControllerOptions) {
  const Context = createContext<PersonalizationController | undefined>(undefined)

  function PersonalizationProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState(() => readStoredState(storageKey, defaultState))
    const autoGeneration = useRef(0)

    // Persist + apply attributes on every change.
    useEffect(() => {
      try {
        window.localStorage.setItem(
          storageKey,
          JSON.stringify(followsTheme(defaultState) ? { ...state, version: STORED_VERSION } : state)
        )
      } catch {
        // ignore persistence failures
      }
      applyPersonalization(state)
    }, [state])

    // Auto brand: derive --color-auto-* from the active wallpaper, else clear.
    // Guarded by a generation counter so a slow extraction can't clobber a newer
    // one. All-or-nothing: on any failure we fall back to the synthetic ramp.
    // NOTE: reads the `dark` class written by the persist+apply effect above —
    // keep that effect declared FIRST so the class is synced before this runs.
    useEffect(() => {
      const root = document.documentElement
      if (state.brand !== 'auto') {
        clearAutoColorRamp(root)
        return
      }
      const generation = ++autoGeneration.current
      const isDark = root.classList.contains('dark')
      const src = resolveWallpaperSrc?.(state.wallpaper, isDark)
      if (!src) {
        applyAutoColorRamp(root, AUTO_FALLBACK_COLOR)
        return
      }
      void extractDominantColor(src).then(color => {
        if (generation !== autoGeneration.current) {
          return
        }
        applyAutoColorRamp(root, color ?? AUTO_FALLBACK_COLOR)
      })
    }, [state.brand, state.wallpaper])

    // Re-apply when the OS color scheme changes while in system mode.
    useEffect(() => {
      if (state.mode !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
        return
      }
      const mq = window.matchMedia('(prefers-color-scheme: dark)')
      const onChange = () => applyPersonalization(state)
      mq.addEventListener('change', onChange)
      return () => mq.removeEventListener('change', onChange)
    }, [state])

    const update = useCallback((partial: Partial<PersonalizationState>) => {
      setState(current => ({ ...current, ...partial }))
    }, [])

    const reset = useCallback(() => setState(defaultState), [])

    const value = useMemo<PersonalizationController>(
      () => ({
        state,
        update,
        reset,
        setMode: (mode: ColorMode) => update({ mode }),
        setTheme: (theme: ThemeId) => update({ theme }),
        setBrand: (brand: BrandId) => update({ brand }),
        setSurface: (surface: SurfaceId) => update({ surface }),
        setSurfaceTint: (surfaceTint: number) => update({ surfaceTint }),
        setTypeScale: (typeScale: TypeScale) => update({ typeScale }),
        setRadius: (radius: RadiusScale) => update({ radius }),
        setPanel: (panel: PanelMaterial) => update({ panel }),
        setFont: (font: FontFamily) => update({ font }),
        setOs: (os: OsSystem) => update({ os }),
        setIconTheme: (iconTheme: IconTheme) => update({ iconTheme }),
        setWallpaper: (wallpaper: string | null) => update({ wallpaper }),
      }),
      [state, update, reset]
    )

    // The chosen system reaches the components too: dialogs and shortcuts follow its habits.
    const parent = useContext(UIEnvironmentContext)
    // The server never saw the stored choice, so hydration reads the default it rendered.
    const os = useSyncExternalStore(
      subscribeToNothing,
      () => state.os,
      () => defaultState.os
    )
    const environment = useMemo(() => ({ ...parent, os }), [parent, os])

    return (
      <Context.Provider value={value}>
        <UIEnvironmentContext.Provider value={environment}>
          {children}
        </UIEnvironmentContext.Provider>
      </Context.Provider>
    )
  }

  function usePersonalization(): PersonalizationController {
    const context = useContext(Context)
    if (!context) {
      throw new Error('usePersonalization must be used within PersonalizationProvider')
    }
    return context
  }

  return { PersonalizationProvider, usePersonalization }
}
