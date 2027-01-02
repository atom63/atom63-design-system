import { MediaFrame } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Scene() {
  return (
    <svg
      aria-hidden
      className="size-full"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 120 150"
    >
      <rect fill="var(--a63-category-sky-subtle)" height="150" width="120" />
      <circle cx="82" cy="46" fill="var(--a63-category-amber)" r="14" />
      <path d="M0 104 38 66l26 26 20-16 36 34v40H0z" fill="var(--a63-category-green)" />
    </svg>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <MediaFrame maxHeight="12rem" ratio={4 / 5}>
      <Scene />
    </MediaFrame>
  ),
  base: (
    <MediaFrame maxHeight="8rem" ratio={4 / 5}>
      <Scene />
    </MediaFrame>
  ),
}
