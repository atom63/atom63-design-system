import { CodeBlock } from '@atom63/mdx/blocks'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@atom63/ui-react'
import { useEffect, useState, type ReactNode } from 'react'
import type { ComponentPlatform, FigmaVariableRef } from 'virtual:atom63-component-platforms'

const PLATFORMS = ['react', 'swiftui', 'figma'] as const
type Platform = (typeof PLATFORMS)[number]

const STORAGE_KEY = 'ds-component-platform'

const PARITY_LABELS: Record<string, string> = {
  'platform-adaptive':
    'intent and accessibility match, while geometry and interaction follow the native convention',
  recipe: 'states, accessibility and motion match',
  strict: 'states, tone, accessibility and recovery match',
}

function isPlatform(value: unknown): value is Platform {
  return PLATFORMS.includes(value as Platform)
}

/**
 * The platform a reader picked last, shared by every component page. The
 * prerendered page shows React; a stored choice applies after hydration.
 */
function useStoredPlatform(): [Platform, (next: Platform) => void] {
  const [platform, setPlatform] = useState<Platform>('react')

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if (isPlatform(stored)) {
        setPlatform(stored)
      }
    } catch {
      // Storage can be unavailable; React stays selected.
    }
  }, [])

  const choose = (next: Platform) => {
    setPlatform(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Ignore persistence failures.
    }
  }

  return [platform, choose]
}

type PlatformData = { slug: string; platform: ComponentPlatform | undefined }

/**
 * The SwiftUI and Figma data covers every component and every token, so it
 * loads on its own, the first time a reader opens one of those tabs.
 */
function usePlatformData(slug: string, needed: boolean): PlatformData | null {
  const [data, setData] = useState<PlatformData | null>(null)

  useEffect(() => {
    if (!needed || data?.slug === slug) {
      return
    }
    let cancelled = false
    void import('virtual:atom63-component-platforms').then(module => {
      if (!cancelled) {
        setData({ platform: module.default[slug], slug })
      }
    })
    return () => {
      cancelled = true
    }
  }, [data?.slug, needed, slug])

  return data?.slug === slug ? data : null
}

/**
 * How to use one component from React, SwiftUI and Figma: the import line,
 * the native renderer with the iOS catalog's snippet, and the Figma variables
 * its recipe is drawn from.
 */
export function ComponentPlatformTabs({
  importStatement,
  label,
  slug,
}: {
  importStatement: string
  label: string
  slug: string
}) {
  const [platform, setPlatform] = useStoredPlatform()
  const data = usePlatformData(slug, platform !== 'react')

  return (
    <Tabs
      className="not-prose my-6"
      onValueChange={value => {
        if (isPlatform(value)) {
          setPlatform(value)
        }
      }}
      value={platform}
    >
      <TabsList aria-label="Platform">
        <TabsTab value="react">React</TabsTab>
        <TabsTab value="swiftui">SwiftUI</TabsTab>
        <TabsTab value="figma">Figma</TabsTab>
      </TabsList>
      <TabsPanel value="react">
        <CodeBlock code={importStatement} lang="tsx" />
        <Note>
          The Preview above shows the story code. Props accept only the values in the contract
          below.
        </Note>
      </TabsPanel>
      <TabsPanel value="swiftui">
        {data ? <SwiftUIPanel label={label} platform={data.platform} /> : <Loading />}
      </TabsPanel>
      <TabsPanel value="figma">
        {data ? <FigmaPanel label={label} platform={data.platform} /> : <Loading />}
      </TabsPanel>
    </Tabs>
  )
}

function Loading() {
  return (
    <p className="m-0 min-h-24 text-sm text-muted-foreground" role="status">
      Loading…
    </p>
  )
}

function Note({ children }: { children: ReactNode }) {
  return <p className="mt-3 mb-0 text-sm leading-6 text-muted-foreground">{children}</p>
}

function Mono({ children }: { children: ReactNode }) {
  return <code className="font-mono text-[0.9em] text-foreground">{children}</code>
}

function SwiftUIPanel({ label, platform }: { label: string; platform?: ComponentPlatform }) {
  const swiftUI = platform?.swiftUI
  if (!swiftUI) {
    return (
      <Note>
        {label} has no SwiftUI counterpart yet. Build it from native SwiftUI with{' '}
        <Mono>AtomTokens</Mono> and <Mono>.atomTheme(_:)</Mono>, which read the same token values.
      </Note>
    )
  }

  const code = `import Atom63UI\n\n${swiftUI.usage ?? `// ${swiftUI.renderer}`}`
  return (
    <>
      <CodeBlock code={code} lang="swift" />
      <Note>
        Rendered by <Mono>{swiftUI.renderer}</Mono> in <Mono>Atom63UI</Mono>, with{' '}
        <Mono>{swiftUI.parity}</Mono> parity: {PARITY_LABELS[swiftUI.parity] ?? swiftUI.parity}.
        See Web and iOS below for what differs.
      </Note>
    </>
  )
}

function groupByCollection(variables: readonly FigmaVariableRef[]) {
  const groups = new Map<string, FigmaVariableRef[]>()
  for (const variable of variables) {
    const group = groups.get(variable.collection)
    if (group) {
      group.push(variable)
    } else {
      groups.set(variable.collection, [variable])
    }
  }
  return [...groups.entries()]
}

function FigmaPanel({ label, platform }: { label: string; platform?: ComponentPlatform }) {
  const variables = platform?.figma.variables ?? []
  const unsynced = platform?.figma.unsynced ?? []
  if (variables.length === 0) {
    return (
      <Note>
        {label} reads no Figma-synced tokens of its own; it takes its look from the components and
        text styles around it.
      </Note>
    )
  }

  return (
    <>
      <p className="mt-0 mb-4 text-sm leading-6 text-muted-foreground">
        {label}&apos;s recipe reads {variables.length} variables that the Figma plugin syncs. Bind a
        Figma layer to the same variable and it follows the theme, brand, mode and density with the
        code.
        {unsynced.length > 0
          ? ` ${unsynced.length} more ${unsynced.length === 1 ? 'token is' : 'tokens are'} resolved in CSS only.`
          : null}
      </p>
      <div className="flex flex-col gap-4">
        {groupByCollection(variables).map(([collection, group]) => (
          <section aria-label={`${collection} collection`} key={collection}>
            <h3 className="mt-0 mb-2 text-xs font-medium text-muted-foreground">
              {collection}{' '}
              <span className="tabular-nums">
                ({group.length} {group.length === 1 ? 'variable' : 'variables'})
              </span>
            </h3>
            <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
              {group.map(variable => (
                <li
                  className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground"
                  key={variable.token}
                  title={variable.token}
                >
                  {variable.name}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
