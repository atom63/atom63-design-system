import { themeLevers, themeRegistry } from '@atom63/ui-foundation'

/**
 * Each theme's signature, read from its `theme.json` in packages/design/tokens/themes through the
 * generated registry: how it turns every lever it touches, the most telling first, and the one or
 * two levers that make it recognisable.
 */
export type ThemeSignature = {
  id: string
  name: string
  summary: string
  levers: readonly {
    defining: boolean
    description: string
    lever: string
    name: string
    note: string
    tokens: number
  }[]
}

export function themeSignatures(): ThemeSignature[] {
  return themeRegistry.map(theme => ({
    id: theme.id,
    name: theme.name,
    summary: theme.summary,
    levers: theme.levers.map(({ lever, note, tokens }) => {
      const known = themeLevers.find(entry => entry.id === lever)
      return {
        defining: (theme.defining as readonly string[]).includes(lever),
        description: known?.description ?? '',
        lever,
        name: known?.name ?? lever,
        note,
        tokens,
      }
    }),
  }))
}

/** The same signatures as Markdown, for the page's text twin (llms.txt). */
export function themeSignaturesMarkdown(): string {
  return themeSignatures()
    .map(theme =>
      [
        `### ${theme.name} (\`${theme.id}\`)`,
        '',
        theme.summary,
        '',
        ...theme.levers.map(
          lever =>
            `- **${lever.name}**${lever.defining ? ' (signature)' : ''}: ${lever.note} ${lever.tokens} ${lever.tokens === 1 ? 'token' : 'tokens'}.`
        ),
      ].join('\n')
    )
    .join('\n\n')
}
