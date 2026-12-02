import type { ReactNode } from 'react'

export interface AppearanceSectionProps {
  children: ReactNode
  title: string
  /** The current choice, read out at the end of the title row (for controls that show no label). */
  value?: ReactNode
}

/* A labelled personalization section: a title over its control. */
export function AppearanceSection({ children, title, value }: AppearanceSectionProps) {
  return (
    <section className="min-w-0 space-y-2.5" data-slot="appearance-section">
      <div className="flex items-center justify-between gap-3">
        <span className="block text-sm font-medium text-[var(--a63-text-primary)]">{title}</span>
        {value === undefined ? null : (
          <span
            className="text-end text-xs font-medium text-[var(--a63-text-secondary)]"
            data-slot="appearance-section-value"
          >
            {value}
          </span>
        )}
      </div>
      {children}
    </section>
  )
}
