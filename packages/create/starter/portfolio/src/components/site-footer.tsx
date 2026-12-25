import { DestinationLink } from '@atom63/ui-react'

import { portfolio } from '../portfolio.config'

export function SiteFooter() {
  const { email, links, name } = portfolio.person
  return (
    <footer className="border-border border-t print:hidden">
      <div className="text-muted-foreground max-w-page-wide mx-auto flex flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm">
        <p>
          {name} · {portfolio.title} · Built with the Atom63 design system
        </p>
        <ul className="flex flex-wrap items-center gap-4">
          <li>
            <DestinationLink href={`mailto:${email}`} kind="internal" tone="muted">
              Email
            </DestinationLink>
          </li>
          {links.map(link => (
            <li key={link.href}>
              <DestinationLink href={link.href} kind="external" tone="muted">
                {link.label}
              </DestinationLink>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
