import { Button, TextTicker } from '@atom63/ui-react'
import { SkipForward } from 'lucide-react'

export default function TextTickerDemo() {
  return (
    <div className="flex w-full max-w-sm items-center gap-group rounded-xl bg-muted p-item">
      <div
        aria-hidden
        className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-category-violet"
      >
        <span className="absolute start-1/4 top-1/3 size-full rounded-full bg-category-amber" />
      </div>
      <div className="grid min-w-0 flex-1 grid-cols-1 text-sm">
        <TextTicker autoPlay className="font-medium" variant="marquee">
          Night Ferry, recorded live at the old grain hall
        </TextTicker>
        <span className="truncate text-muted-foreground">Orrin Vale</span>
      </div>
      <Button aria-label="Next track" size="icon-sm" tone="muted" variant="ghost">
        <SkipForward aria-hidden />
      </Button>
    </div>
  )
}
