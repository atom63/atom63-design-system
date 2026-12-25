import type { MediaCandidate } from './blocks/media-decision/media-decision'
import type { ReviewDecision } from './pages/media-review-page/media-review-page'

/*
 * Story pictures for the media templates. They are drawn from the category
 * palette, as content with its own colours is, so they follow the theme and
 * the mode and need no network.
 */
export function Picture({ hue, pose = 0 }: { hue: string; pose?: number }) {
  return (
    <svg aria-hidden className="size-full" preserveAspectRatio="xMidYMid slice" viewBox="0 0 60 80">
      <rect fill={`var(--a63-category-${hue}-subtle)`} height="80" width="60" />
      <circle cx={30 + pose * 4} cy="34" fill={`var(--a63-category-${hue})`} r={12 + pose} />
      <rect
        fill={`var(--a63-category-${hue})`}
        height="18"
        rx="9"
        width="34"
        x={13 + pose * 2}
        y="52"
      />
    </svg>
  )
}

export const candidates: readonly MediaCandidate[] = [
  { id: 'v1', label: 'v1 · first pass', media: <Picture hue="amber" />, note: 'Closer crop' },
  {
    id: 'v2',
    label: 'v2 · bigger expression',
    media: <Picture hue="orange" pose={2} />,
    note: 'Mouth open, eyes wider',
  },
  {
    id: 'v3',
    label: 'v3 · turned',
    media: <Picture hue="rose" pose={-2} />,
    note: 'Three-quarter view',
  },
  {
    id: 'v4',
    label: 'v4 · flat light',
    media: <Picture hue="yellow" pose={1} />,
    note: 'Softer shadows',
  },
]

const history = (
  <div className="gap-item grid grid-cols-3">
    {(['slate', 'stone', 'zinc'] as const).map((hue, index) => (
      <div className="aspect-3/4 overflow-hidden rounded-md" key={hue}>
        <Picture hue={hue} pose={index - 1} />
      </div>
    ))}
  </div>
)

export const decisions: readonly ReviewDecision[] = [
  {
    candidates,
    details: [
      { label: 'Prompt', value: 'Mascot waving, cheerful, studio light, plain backdrop' },
      { label: 'Model', value: 'image-gen 4 · 1024 × 1365' },
      { label: 'Seed', value: '48213' },
    ],
    history,
    id: 'hero',
    prompt: 'Which pose should lead the landing page? v2 pushes the expression further.',
    title: 'Hero · mascot pose',
  },
  {
    candidates: candidates.slice(0, 3),
    details: [
      { label: 'Prompt', value: 'Mascot reading a map, side light' },
      { label: 'Model', value: 'image-gen 4 · 1024 × 1365' },
    ],
    id: 'guide',
    prompt: 'Pick the illustration for the getting-started guide.',
    title: 'Guide · header art',
  },
  {
    candidates: candidates.slice(1, 3),
    details: [{ label: 'Prompt', value: 'Mascot asleep on a stack of books' }],
    id: 'empty',
    prompt: 'For the empty inbox. Two takes this time.',
    title: 'Empty inbox · illustration',
  },
]
