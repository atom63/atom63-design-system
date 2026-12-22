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
    <section className="a63-AppearanceSection flex min-w-0 flex-col" data-slot="appearance-section">
      <div className="a63-AppearanceSection-header flex items-center justify-between">
        <span className="a63-AppearanceSection-title block">{title}</span>
        {value === undefined ? null : (
          <span
            className="a63-AppearanceSection-value text-end"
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
