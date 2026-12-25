import { Toggle } from '@atom63/ui-react'
import { Heart, Repeat, Shuffle } from 'lucide-react'

function Cover() {
  return (
    <svg aria-hidden className="size-14 shrink-0 rounded-md" viewBox="0 0 56 56">
      <rect className="fill-category-indigo" height="56" width="56" />
      <circle className="fill-category-amber" cx="28" cy="32" r="13" />
      <path className="fill-category-blue" d="M0 36c10-6 18 4 28 0s18-5 28 0v20H0z" />
      <path className="fill-category-indigo" d="M0 45c10-5 18 4 28 0s18-4 28 0v11H0z" />
    </svg>
  )
}

export default function ToggleDemo() {
  return (
    <div className="flex w-full max-w-sm items-center gap-group">
      <Cover />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">Low tide</p>
        <p className="truncate text-sm text-muted-foreground">Harbour Lights</p>
      </div>
      <div className="flex gap-tight">
        <Toggle aria-label="Favourite" defaultPressed>
          <Heart aria-hidden />
        </Toggle>
        <Toggle aria-label="Shuffle">
          <Shuffle aria-hidden />
        </Toggle>
        <Toggle aria-label="Repeat">
          <Repeat aria-hidden />
        </Toggle>
      </div>
    </div>
  )
}
