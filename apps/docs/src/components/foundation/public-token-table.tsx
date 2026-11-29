import publicTier from '@atom63/styles/tokens/public-tier.json'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@atom63/ui-react'

type PublicToken = {
  description: string
  readOnly?: boolean
  role?: string
}

type PublicTierGroup = {
  description: string
  id: string
  label: string
  tokens: Record<string, PublicToken>
}

// JSON imports type each group's token map as its own literal shape; the shared shape is narrower.
const groups = (publicTier as unknown as { groups: PublicTierGroup[] }).groups

/** One table per group of the public token tier, read from styles' public-tier.json. */
export function PublicTokenTable({ group }: { group: string }) {
  const entry = groups.find(candidate => candidate.id === group)
  if (!entry) return null

  return (
    <div className="ds-api-table not-prose overflow-hidden rounded-xl border border-border">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-[38%] font-mono text-[11px] tracking-wider uppercase">
              Token
            </TableHead>
            <TableHead className="font-mono text-[11px] tracking-wider uppercase">Use</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Object.entries(entry.tokens).map(([cssVar, token]) => (
            <TableRow key={cssVar}>
              <TableCell className="align-top font-mono text-xs text-foreground">
                {cssVar}
                {token.role ? (
                  <span className="ms-1.5 font-sans text-[11px] text-muted-foreground">
                    {token.role}
                  </span>
                ) : null}
              </TableCell>
              <TableCell className="align-top text-sm leading-relaxed whitespace-normal text-muted-foreground">
                {token.description}
                {token.readOnly ? ' Read-only.' : ''}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

/** The number of public tokens, so the page never states a stale count. */
export const publicTokenCount = groups.reduce(
  (total, group) => total + Object.keys(group.tokens).length,
  0
)
