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

/**
 * The Figma data covers every component and every token, so it loads on its
 * own instead of riding in the page's chunk.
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
 * One row per catalog component: how many of its recipe tokens reach Figma as
 * variables, and the accessibility outcomes its behavior contract promises.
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

  const contracts = componentCatalogItems.filter(item => platforms[item.slug]?.contract).length

  return (
    <div className="not-prose my-6 space-y-8" data-mdx-width="wide">
      <p className="m-0 text-sm text-muted-foreground tabular-nums">
        {componentCatalogItems.length} components · {contracts} with a behavior contract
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
            <table className="w-full min-w-[28rem] border-collapse text-start text-sm">
              <thead className="bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-start font-medium" scope="col">
                    Component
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
                  const contract = platform?.contract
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
                      <td className="px-3 py-2 tabular-nums">
                        {total > 0 ? (
                          `${synced} of ${total}`
                        ) : (
                          <span className="text-muted-foreground">No recipe</span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {contract && contract.accessibilityOutcomes.length > 0 ? (
                          <ul className="m-0 list-none space-y-0.5 p-0">
                            {contract.accessibilityOutcomes.map(outcome => (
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
