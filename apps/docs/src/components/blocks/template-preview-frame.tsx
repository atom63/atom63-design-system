import { useEffect, useState } from 'react'
import { templateStoryLoaders } from '../../lib/template-stories'
import { type StoryModule, StoryModulePreview } from '../component-reference-page'

/** Renders a template's Desktop story full-bleed, the way Storybook's canvas does. */
export function TemplatePreviewFrame({ templateId }: { templateId: string }) {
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
