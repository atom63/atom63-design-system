import { PreviewCard, PreviewCardPopup, PreviewCardTrigger } from '@atom63/ui-react'
import type { ComponentProps } from 'react'

function Dunes() {
  return (
    <svg aria-hidden className="block w-full rounded-md" viewBox="0 0 224 112">
      <rect className="fill-category-amber-subtle" height="112" width="224" />
      <circle className="fill-category-orange" cx="164" cy="40" r="16" />
      <path className="fill-category-amber" d="M0 78 C48 46 92 52 132 74 S204 88 224 70 V112 H0Z" />
      <path
        className="fill-category-orange"
        d="M0 98 C56 70 116 78 152 94 S208 104 224 96 V112 H0Z"
      />
    </svg>
  )
}

export default function PreviewCardDemo(props: ComponentProps<typeof PreviewCard>) {
  return (
    <div className="grid min-h-88 w-full max-w-md grid-cols-1 content-start gap-item rounded-xl border border-border bg-background p-section text-sm">
      <p className="m-0 font-medium text-foreground">Before you go</p>
      <p className="m-0 text-muted-foreground">
        The last shop is in Merzouga, so fill every bottle there. Pack light and start before
        sunrise. The route follows{' '}
        <PreviewCard {...props}>
          <PreviewCardTrigger
            className="font-medium text-foreground underline underline-offset-4"
            href="#dunes"
          >
            Three days in the dunes
          </PreviewCardTrigger>
          <PreviewCardPopup align="end">
            <Dunes />
            <div>
              <p className="m-0 font-medium text-foreground">Three days in the dunes</p>
              <p className="m-0 text-muted-foreground">Field notes, 8 min read</p>
            </div>
          </PreviewCardPopup>
        </PreviewCard>
        .
      </p>
    </div>
  )
}
