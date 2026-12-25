import { Marquee } from '@atom63/ui-react'

const RECORDS = [
  { artist: 'Ada Moreau', cover: 'bg-category-amber', mark: 'bg-category-rose', title: 'Low Tide' },
  {
    artist: 'Juno Aalto',
    cover: 'bg-category-sky',
    mark: 'bg-category-indigo',
    title: 'Glasshouse',
  },
  {
    artist: 'Orrin Vale',
    cover: 'bg-category-violet',
    mark: 'bg-category-amber',
    title: 'Night Ferry',
  },
  {
    artist: 'Kofi Mensah',
    cover: 'bg-category-emerald',
    mark: 'bg-category-lime',
    title: 'Palm Suite',
  },
  {
    artist: 'Sol Ibarra',
    cover: 'bg-category-rose',
    mark: 'bg-category-orange',
    title: 'Slow Morning',
  },
]

export default function MarqueeDemo() {
  return (
    <Marquee aria-label="New this week" className="w-full" gap="1.5rem">
      {RECORDS.map(({ artist, cover, mark, title }) => (
        <div className="grid w-32 gap-item" key={title}>
          <div
            aria-hidden
            className={['relative aspect-square overflow-hidden rounded-lg', cover].join(' ')}
          >
            <span
              className={['absolute start-1/4 top-1/3 size-full rounded-full', mark].join(' ')}
            />
          </div>
          <div className="grid text-sm">
            <span className="truncate font-medium">{title}</span>
            <span className="truncate text-muted-foreground">{artist}</span>
          </div>
        </div>
      ))}
    </Marquee>
  )
}
