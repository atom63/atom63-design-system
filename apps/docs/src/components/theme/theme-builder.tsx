import { CodeBlock } from '@atom63/mdx/blocks'
import { Atom63Theme, Button, Tabs, TabsList, TabsContent, TabsTrigger } from '@atom63/ui-react'
import {
  AppearancePanel,
  type AppearanceSectionId,
  type PersonalizationController,
  type PersonalizationState,
  resolveTheme,
} from '@atom63/ui-react/theme'
import { RotateCcw } from 'lucide-react'
import { useId, useMemo, useState, type CSSProperties } from 'react'
import { useTheme } from '../../theme'
import { ShowcaseCards } from '../landing/showcase-cards'

const SECTIONS: readonly AppearanceSectionId[] = [
  'theme',
  'brand',
  'surface',
  'surfaceTint',
  'typeScale',
  'radius',
  'panel',
  'font',
]

const DEFAULT_STATE: PersonalizationState = {
  mode: 'system',
  theme: 'modern',
  brand: 'blue',
  surface: 'gray',
  surfaceTint: 0,
  typeScale: 'normal',
  radius: 'theme',
  panel: 'solid',
  font: 'theme',
  os: 'auto',
  iconTheme: 'realistic',
  wallpaper: null,
}

/** The axes the builder edits, in the order the snippets list them. */
type BuilderAxis = 'theme' | 'brand' | 'surface' | 'typeScale' | 'radius' | 'panel' | 'font'

const ATTRIBUTES: ReadonlyArray<readonly [BuilderAxis, string]> = [
  ['theme', 'data-a63-theme'],
  ['brand', 'data-a63-brand'],
  ['surface', 'data-a63-surface'],
  ['typeScale', 'data-a63-type-scale'],
  ['radius', 'data-a63-radius'],
  ['panel', 'data-a63-panel'],
  ['font', 'data-a63-font'],
]

function useBuilderController(): PersonalizationController {
  const [state, setState] = useState(DEFAULT_STATE)

  return useMemo(() => {
    const update = (partial: Partial<PersonalizationState>) => {
      setState(previous => ({ ...previous, ...partial }))
    }
    return {
      state,
      update,
      reset: () => {
        setState(DEFAULT_STATE)
      },
      setMode: mode => update({ mode }),
      setTheme: theme => update({ theme }),
      setBrand: brand => update({ brand }),
      setSurface: surface => update({ surface }),
      setSurfaceTint: surfaceTint => update({ surfaceTint }),
      setTypeScale: typeScale => update({ typeScale }),
      setRadius: radius => update({ radius }),
      setPanel: panel => update({ panel }),
      setFont: font => update({ font }),
      setOs: os => update({ os }),
      setIconTheme: iconTheme => update({ iconTheme }),
      setWallpaper: wallpaper => update({ wallpaper }),
    }
  }, [state])
}

function htmlSnippet(state: PersonalizationState): string {
  const drawn = { ...state, theme: resolveTheme(state) }
  const lines = ATTRIBUTES.map(([axis, attribute]) => `  ${attribute}="${drawn[axis]}"`)
  if (state.surfaceTint > 0) lines.push(`  style="--a63-surface-tint: ${state.surfaceTint}%"`)
  return `<html\n${lines.join('\n')}\n>`
}

function reactSnippet(state: PersonalizationState): string {
  const fields = Object.entries({ ...state, mode: 'system' })
    .map(
      ([key, value]) => `    ${key}: ${typeof value === 'string' ? `'${value}'` : String(value)},`
    )
    .join('\n')
  return `import { createPersonalizationController } from '@atom63/ui-react/theme'

export const { PersonalizationProvider, usePersonalization } = createPersonalizationController({
  storageKey: 'my-app:appearance',
  defaultState: {
${fields}
  },
})`
}

/**
 * Pick a theme, brand, surface, type scale, radius, panel and font, see the real
 * components take them, and copy the attributes or the controller setup.
 */
export function ThemeBuilder() {
  const controller = useBuilderController()
  const { state } = controller
  // The preview follows the site's mode; the header switch changes it.
  const { isDark } = useTheme()
  const titleId = useId()
  const previewAttributes = Object.fromEntries(
    ATTRIBUTES.map(([axis, attribute]) => [attribute, state[axis]])
  )
  const isDefault = ATTRIBUTES.every(([axis]) => state[axis] === DEFAULT_STATE[axis])

  return (
    <div className="not-prose my-8 flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)]">
        <section aria-labelledby={titleId} className="flex min-w-0 flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-headline text-foreground" id={titleId}>
              Customize
            </h2>
            <Button
              disabled={isDefault && state.surfaceTint === 0}
              onClick={controller.reset}
              size="sm"
              tone="muted"
              type="button"
              variant="ghost"
            >
              <RotateCcw aria-hidden />
              Reset
            </Button>
          </div>
          <AppearancePanel autoBrand={false} controller={controller} sections={SECTIONS} />
        </section>
        <Atom63Theme
          {...previewAttributes}
          aria-label="Preview"
          className="theme-builder-preview min-w-0 self-start rounded-2xl bg-background p-3 font-(family-name:--a63-font-app) text-foreground md:p-6"
          mode={isDark ? 'dark' : 'light'}
          role="region"
          style={{ '--a63-surface-tint': `${state.surfaceTint}%` } as CSSProperties}
          theme={resolveTheme(state)}
        >
          <ShowcaseCards layout="stacked" />
        </Atom63Theme>
      </div>
      <Tabs defaultValue="html">
        <TabsList aria-label="Setup">
          <TabsTrigger value="html">HTML attributes</TabsTrigger>
          <TabsTrigger value="react">React controller</TabsTrigger>
        </TabsList>
        <TabsContent value="html">
          <CodeBlock code={htmlSnippet(state)} lang="html" />
        </TabsContent>
        <TabsContent value="react">
          <CodeBlock code={reactSnippet(state)} lang="tsx" />
        </TabsContent>
      </Tabs>
    </div>
  )
}
