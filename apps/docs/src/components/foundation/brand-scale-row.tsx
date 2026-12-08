import { BRAND_SCALES, NEUTRAL_SCALES } from '../../foundation/token-meta'
import { FoundationPreviewPanel } from './preview-panel'
import { clsx } from 'clsx'

const BRAND_500: Record<string, string> = {
  blue: 'bg-brand-blue-500',
  orange: 'bg-brand-orange-500',
  green: 'bg-brand-green-500',
  pink: 'bg-brand-pink-500',
  violet: 'bg-brand-violet-500',
  rose: 'bg-brand-rose-500',
}

const NEUTRAL_9: Record<string, string> = {
  gray: 'bg-surface-gray-light-9 dark:bg-surface-gray-dark-9',
  mauve: 'bg-surface-mauve-light-9 dark:bg-surface-mauve-dark-9',
  slate: 'bg-surface-slate-light-9 dark:bg-surface-slate-dark-9',
  sage: 'bg-surface-sage-light-9 dark:bg-surface-sage-dark-9',
  olive: 'bg-surface-olive-light-9 dark:bg-surface-olive-dark-9',
  sand: 'bg-surface-sand-light-9 dark:bg-surface-sand-dark-9',
}

export function BrandScaleRow() {
  return (
    <FoundationPreviewPanel className="grid gap-2 sm:grid-cols-2">
      {BRAND_SCALES.map(({ id, label }) => (
        <div
          key={id}
          className="flex items-center gap-3 rounded-md border border-border bg-background/70 p-2.5"
        >
          <div className={clsx('size-8 shrink-0 rounded-sm border border-border', BRAND_500[id])} />
          <div>
            <p className="font-mono text-xs text-foreground">{id}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="font-mono text-[10px] text-muted-foreground">color-brand-{id}-500</p>
          </div>
        </div>
      ))}
    </FoundationPreviewPanel>
  )
}

export function NeutralScaleRow() {
  return (
    <FoundationPreviewPanel className="grid gap-2 sm:grid-cols-2">
      {NEUTRAL_SCALES.map(({ id, label }) => (
        <div
          key={id}
          className="flex items-center gap-3 rounded-md border border-border bg-background/70 p-2.5"
        >
          <div className={clsx('size-8 shrink-0 rounded-sm border border-border', NEUTRAL_9[id])} />
          <div>
            <p className="font-mono text-xs text-foreground">{id}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="font-mono text-[10px] text-muted-foreground">
              color-surface-{id}-light-9 / dark-9
            </p>
          </div>
        </div>
      ))}
    </FoundationPreviewPanel>
  )
}
