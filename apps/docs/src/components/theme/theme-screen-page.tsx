import { useLayoutEffect, useState } from 'react'
import { requestedTheme } from '../blocks/template-preview-frame'
import { themeScreens } from './specimens/screens'

/** Draws one full-screen component in the theme and mode of the address. */
export function ThemeScreenPage({ screenId }: { screenId: string }) {
  const [ready, setReady] = useState(false)
  useLayoutEffect(() => {
    const root = document.documentElement
    const mode =
      new URLSearchParams(window.location.search).get('mode') === 'dark' ? 'dark' : 'light'
    root.classList.remove('light', 'dark')
    root.classList.add(mode)
    root.setAttribute('data-a63-theme', requestedTheme(window.location.search) ?? 'modern')
    // The overlay mounts after the theme is set, so it never animates from another one.
    setReady(true)
  }, [])

  const screen = themeScreens.find(entry => entry.id === screenId)
  if (!screen) {
    return (
      <main className="p-6 text-sm text-muted-foreground">
        <p className="m-0">No screen is called {screenId}.</p>
      </main>
    )
  }
  if (!ready) return null
  return (
    <main className="min-h-dvh bg-background text-foreground">
      <screen.Screen />
    </main>
  )
}
