import { MediaTile } from '@atom63/ui-react'
import { useState } from 'react'

const COVERS = [
  {
    name: 'Dawn',
    sky: 'fill-category-amber-subtle',
    sun: 'fill-category-orange',
    hill: 'fill-category-rose',
  },
  {
    name: 'Noon',
    sky: 'fill-category-sky-subtle',
    sun: 'fill-category-yellow',
    hill: 'fill-category-green',
  },
  {
    name: 'Dusk',
    sky: 'fill-category-violet-subtle',
    sun: 'fill-category-pink',
    hill: 'fill-category-indigo',
  },
]

function Landscape({ hill, sky, sun }: { hill: string; sky: string; sun: string }) {
  return (
    <svg aria-hidden preserveAspectRatio="xMidYMid slice" viewBox="0 0 120 150">
      <rect className={sky} height="150" width="120" />
      <circle className={sun} cx="78" cy="58" r="18" />
      <path className={hill} d="M0 96 C28 70 52 78 74 98 S108 108 120 92 V150 H0Z" opacity="0.6" />
      <path className={hill} d="M0 124 C34 100 62 112 84 122 S112 122 120 114 V150 H0Z" />
    </svg>
  )
}

export default function MediaTileDemo() {
  const [cover, setCover] = useState('Noon')

  return (
    <div
      aria-label="Album cover"
      className="grid w-full max-w-md grid-cols-3 gap-item"
      role="group"
    >
      {COVERS.map(({ name, ...scene }) => (
        <MediaTile
          aspectRatio="4 / 5"
          key={name}
          label={name}
          media={<Landscape {...scene} />}
          onPressedChange={() => setCover(name)}
          pressed={cover === name}
        />
      ))}
    </div>
  )
}
