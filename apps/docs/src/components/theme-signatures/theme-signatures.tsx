import { Badge, Button, Card, CardContent, Input } from '@atom63/ui-react'

import { themeSignatures } from '../../lib/theme-signatures'

/**
 * Every shipped theme with its signature: a specimen drawn in the theme, its character, and how it
 * turns each lever, the levers that make it recognisable first. The text comes from each theme's
 * `theme.json` in packages/design.
 */
export function ThemeSignatures() {
  return (
    <div className="not-prose not-mdx my-6 grid grid-cols-1 gap-section">
      {themeSignatures().map(theme => (
        <section
          aria-labelledby={`theme-signature-${theme.id}`}
          className="@container"
          key={theme.id}
        >
          <div className="grid grid-cols-1 gap-group @2xl:grid-cols-[minmax(0,1fr)_minmax(0,15rem)] @2xl:gap-x-section">
            <div className="grid grid-cols-1 content-start gap-tight">
              <h3
                className="text-base font-semibold text-foreground"
                id={`theme-signature-${theme.id}`}
              >
                {theme.name}{' '}
                <code className="font-mono text-sm text-muted-foreground">{theme.id}</code>
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{theme.summary}</p>
            </div>
            <div
              className="self-start @2xl:col-start-2 @2xl:row-span-2 @2xl:row-start-1"
              data-a63-theme={theme.id}
            >
              <Card>
                <CardContent className="grid grid-cols-1 gap-item">
                  <Input aria-label={`Example field, ${theme.name}`} defaultValue="Field" />
                  <Button type="button">Action</Button>
                </CardContent>
              </Card>
            </div>
            <dl className="grid grid-cols-1 content-start gap-item text-sm">
              {theme.levers.map(lever => (
                <div
                  className="grid grid-cols-1 gap-tight @md:grid-cols-[8rem_minmax(0,1fr)] @md:gap-group"
                  key={lever.lever}
                >
                  <dt className="flex items-center gap-tight self-start leading-relaxed font-medium text-foreground">
                    {lever.name}
                    {lever.defining ? (
                      <Badge size="sm" variant="outline">
                        Signature
                      </Badge>
                    ) : null}
                  </dt>
                  <dd className="leading-relaxed text-muted-foreground" title={lever.description}>
                    {lever.note}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ))}
    </div>
  )
}
