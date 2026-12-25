import {
  Avatar,
  AvatarFallback,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@atom63/ui-react'
import type { ComponentProps } from 'react'

export default function HoverCardDemo(props: ComponentProps<typeof HoverCard>) {
  return (
    <div className="grid min-h-64 w-full max-w-md grid-cols-1 content-start gap-item rounded-xl border border-border bg-background p-section text-sm">
      <p className="m-0 font-medium text-foreground">Print schedule</p>
      <p className="m-0 text-muted-foreground">
        Paper arrives on Tuesday and the covers dry overnight. The spring catalogue goes to print on
        Friday. Last pages were checked by{' '}
        <HoverCard {...props}>
          <HoverCardTrigger
            className="font-medium text-foreground underline underline-offset-4"
            href="#ines"
          >
            Inês Duarte
          </HoverCardTrigger>
          <HoverCardContent align="start" className="grid grid-cols-1 gap-item">
            <div className="flex items-center gap-item">
              <Avatar>
                <AvatarFallback>ID</AvatarFallback>
              </Avatar>
              <div>
                <p className="m-0 text-sm font-medium text-foreground">Inês Duarte</p>
                <p className="m-0 text-xs text-muted-foreground">Print editor, Lisbon</p>
              </div>
            </div>
            <p className="m-0 text-sm text-muted-foreground">
              Away until Monday. Ask Tomás about proofs.
            </p>
          </HoverCardContent>
        </HoverCard>
        .
      </p>
    </div>
  )
}
