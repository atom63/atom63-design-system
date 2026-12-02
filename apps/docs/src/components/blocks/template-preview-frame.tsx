import { THEME_OPTIONS } from '@atom63/ui-react/theme'
import { useEffect, useLayoutEffect, useState } from 'react'
import { templateStoryLoaders } from '../../lib/template-stories'
import { type StoryModule, StoryModulePreview } from '../component-reference-page'

/** The theme a gallery frame asked for in `?theme=`, when it names one of the bundled themes. */
export function requestedTheme(search: string): string | null {
  const theme = new URLSearchParams(search).get('theme')
  return THEME_OPTIONS.some(option => option.id === theme) ? theme : null
}

/**
 * Renders a template's Desktop story full-bleed, the way Storybook's canvas
 * does, in the theme the gallery asked for. The gallery changes the theme of
 * an open frame in place, on the same attribute.
 */
export function TemplatePreviewFrame({ templateId }: { templateId: string }) {
  useLayoutEffect(() => {
    const theme = requestedTheme(window.location.search)
    if (theme) document.documentElement.setAttribute('data-a63-theme', theme)
  }, [])

  const [storyModule, setStoryModule] = useState<StoryModule | null>(null)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    const load = templateStoryLoaders.get(templateId)
    if (!load) {
      setMissing(true)
      return
    }
    let active = true
    void load().then(module => {
      if (active) setStoryModule(module)
    })
    return () => {
      active = false
    }
  }, [templateId])

  if (missing) {
    return (
      <main className="p-6 text-sm text-muted-foreground">
        <p className="m-0">No template is called {templateId}.</p>
      </main>
    )
  }
  if (!storyModule) return null
  return <StoryModulePreview storyExport="Desktop" storyModule={storyModule} />
}
