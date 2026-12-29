import { ScrollArea } from '@atom63/ui-react'
import { Link } from '@tanstack/react-router'
import {
  componentCatalogGroups,
  componentCatalogItems,
  componentDocPath,
  componentLabel,
} from '../lib/component-catalog'
import { getComponentContractDoc, outcomeLabel } from '../lib/component-contract'

/**
 * One row per catalog component: the accessibility outcomes its behavior
 * contract promises.
 */
export function ComponentPlatformMatrix() {
  const outcomes = (slug: string) =>
    getComponentContractDoc(slug)?.crossRenderer?.accessibilityOutcomes ?? []
  const contracts = componentCatalogItems.filter(item => outcomes(item.slug).length > 0).length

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
          <ScrollArea className="rounded-md border border-border" orientation="horizontal">
            <table className="w-full min-w-[20rem] border-collapse text-start text-sm">
              <thead className="bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-start font-medium" scope="col">
                    Component
                  </th>
                  <th className="px-3 py-2 text-start font-medium" scope="col">
                    Accessibility outcomes
                  </th>
                </tr>
              </thead>
              <tbody>
                {group.items.map(item => {
                  const list = outcomes(item.slug)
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
                        {list.length > 0 ? (
                          <ul className="m-0 list-none space-y-0.5 p-0">
                            {list.map(outcome => (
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
          </ScrollArea>
        </section>
      ))}
    </div>
  )
}
