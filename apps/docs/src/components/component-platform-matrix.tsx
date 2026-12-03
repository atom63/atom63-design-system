import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import type { ComponentPlatform } from 'virtual:atom63-component-platforms'
import {
  componentCatalogGroups,
  componentCatalogItems,
  componentDocPath,
  componentLabel,
} from '../lib/component-catalog'

/** `exposes-label` -> `Exposes label`. */
export function outcomeLabel(outcome: string): string {
  const words = outcome.split('-').join(' ')
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export type ParityCounts = Record<string, number>

/** How many catalog components each SwiftUI parity level covers, and how many are web only. */
export function parityCounts(
  platforms: Record<string, ComponentPlatform>,
  slugs: readonly string[]
): { parity: ParityCounts; webOnly: number } {
  const parity: ParityCounts = {}
  let webOnly = 0
  for (const slug of slugs) {
    const swiftUI = platforms[slug]?.swiftUI
    if (swiftUI) {
      parity[swiftUI.parity] = (parity[swiftUI.parity] ?? 0) + 1
    } else {
      webOnly += 1
    }
  }
  return { parity, webOnly }
}

/**
 * The SwiftUI and Figma data covers every component and every token, so it
 * loads on its own instead of riding in the page's chunk.
 */
function usePlatforms(): Record<string, ComponentPlatform> | null {
  const [platforms, setPlatforms] = useState<Record<string, ComponentPlatform> | null>(null)

  useEffect(() => {
    let cancelled = false
    void import('virtual:atom63-component-platforms').then(module => {
      if (!cancelled) {
        setPlatforms(module.default)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  return platforms
}

/**
 * One row per catalog component: whether it has a SwiftUI renderer and at
 * what parity, how many of its recipe tokens reach Figma as variables, and the
 * accessibility outcomes both renderers promise.
 */
export function ComponentPlatformMatrix() {
  const platforms = usePlatforms()

  if (!platforms) {
    return (
      <p aria-live="polite" className="text-sm text-muted-foreground">
        Loading platform coverage…
      </p>
    )
  }

  const { parity, webOnly } = parityCounts(
    platforms,
    componentCatalogItems.map(item => item.slug)
  )

  return (
    <div className="not-prose my-6 space-y-8" data-mdx-width="wide">
      <p className="m-0 text-sm text-muted-foreground tabular-nums">
        {componentCatalogItems.length} components ·{' '}
        {Object.entries(parity)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([level, count]) => `${count} ${level}`)
          .join(' · ')}{' '}
        · {webOnly} web only
      </p>
      {componentCatalogGroups.map(group => (
        <section
          aria-labelledby={`platform-group-${group.id}`}
          className="space-y-3"
          key={group.id}
        >
          <h2 className="m-0 text-base font-semibold" id={`platform-group-${group.id}`}>
            {group.title}
          </h2>
          <div className="overflow-x-auto rounded-md border border-border">
            <table className="w-full min-w-[40rem] border-collapse text-start text-sm">
              <thead className="bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-start font-medium" scope="col">
                    Component
                  </th>
                  <th className="px-3 py-2 text-start font-medium" scope="col">
                    SwiftUI
                  </th>
                  <th className="px-3 py-2 text-start font-medium" scope="col">
                    Parity
                  </th>
                  <th className="px-3 py-2 text-start font-medium" scope="col">
                    Figma variables
                  </th>
                  <th className="px-3 py-2 text-start font-medium" scope="col">
                    Accessibility outcomes
                  </th>
                </tr>
              </thead>
              <tbody>
                {group.items.map(item => {
                  const platform = platforms[item.slug]
                  const swiftUI = platform?.swiftUI
                  const synced = platform?.figma.variables.length ?? 0
                  const total = synced + (platform?.figma.unsynced.length ?? 0)
                  return (
                    <tr className="border-t border-border align-top" key={item.slug}>
                      <th className="px-3 py-2 text-start font-medium" scope="row">
                        <Link
                          className="underline-offset-4 hover:underline"
                          to={componentDocPath(item.slug)}
                        >
                          {componentLabel(item.slug)}
                        </Link>
                      </th>
                      <td className="px-3 py-2">
                        {swiftUI ? (
                          <code className="font-mono text-xs">{swiftUI.renderer}</code>
                        ) : (
                          <span className="text-muted-foreground">Web only</span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {swiftUI ? (
                          swiftUI.parity
                        ) : (
                          <span className="text-muted-foreground">–</span>
                        )}
                      </td>
                      <td className="px-3 py-2 tabular-nums">
                        {total > 0 ? (
                          `${synced} of ${total}`
                        ) : (
                          <span className="text-muted-foreground">No recipe</span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {swiftUI && swiftUI.accessibilityOutcomes.length > 0 ? (
                          <ul className="m-0 list-none space-y-0.5 p-0">
                            {swiftUI.accessibilityOutcomes.map(outcome => (
                              <li key={outcome}>{outcomeLabel(outcome)}</li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-muted-foreground">Checked by axe on the web</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  )
}
