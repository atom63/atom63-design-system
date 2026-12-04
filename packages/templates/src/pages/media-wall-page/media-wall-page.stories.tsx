import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  landmarkParameters,
  phoneGlobals,
  tabletGlobals,
  ThemeMatrix,
  themeMatrixParameters,
  wideGlobals,
} from '../../story-matrix'
import { MediaWallPage, type WallDay } from './media-wall-page'

/* Story pictures drawn from the category palette, so they follow the theme and need no network. */
function Picture({ hue, shape }: { hue: string; shape: number }) {
  return (
    <svg
      aria-hidden
      className="block size-full"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 60 60"
    >
      <rect fill={`var(--a63-category-${hue}-subtle)`} height="60" width="60" />
      {shape % 3 === 0 ? (
        <circle cx="30" cy="30" fill={`var(--a63-category-${hue})`} r="16" />
      ) : shape % 3 === 1 ? (
        <rect fill={`var(--a63-category-${hue})`} height="28" rx="6" width="28" x="16" y="16" />
      ) : (
        <path d="M30 12 50 46H10Z" fill={`var(--a63-category-${hue})`} />
      )}
    </svg>
  )
}

const hues = ['amber', 'sky', 'rose', 'emerald', 'violet', 'orange', 'teal', 'pink', 'lime']
const kinds = ['photos', 'renders', 'sketches']

const picture = (day: string, index: number) => {
  const hue = hues[index % hues.length] ?? 'gray'
  const kind = kinds[index % kinds.length] ?? 'photos'
  const title = `${day} ${String(index + 1).padStart(2, '0')}`
  return {
    alt: `A ${hue} ${kind.slice(0, -1)}`,
    id: `${day}-${index}`,
    kinds: [kind],
    render: (
      <div className="aspect-square w-[min(100cqw,100cqh)] overflow-hidden rounded-lg">
        <Picture hue={hue} shape={index} />
      </div>
    ),
    thumbnail: <Picture hue={hue} shape={index} />,
    title,
  }
}

const days: WallDay[] = [
  {
    id: 'today',
    label: 'Today',
    pictures: Array.from({ length: 7 }, (_, i) => picture('Today', i)),
  },
  {
    id: 'tue',
    label: 'Tuesday, 1 December',
    pictures: Array.from({ length: 11 }, (_, i) => picture('Tuesday', i + 3)),
  },
  {
    id: 'mon',
    label: 'Monday, 30 November',
    pictures: Array.from({ length: 5 }, (_, i) => picture('Monday', i + 5)),
  },
]

const all = days.flatMap(day => day.pictures)
const filters = [
  { count: all.length, label: 'All', value: 'all' },
  ...kinds.map(kind => ({
    count: all.filter(item => item.kinds.includes(kind)).length,
    label: kind.charAt(0).toUpperCase() + kind.slice(1),
    value: kind,
  })),
]

const meta = {
  title: 'Templates/Pages/Media wall page',
  component: MediaWallPage,
  parameters: { ...landmarkParameters, layout: 'fullscreen' },
  args: { days, filters, more: 'rest', onRetry: () => undefined },
} satisfies Meta<typeof MediaWallPage>

export default meta

type Story = StoryObj<typeof meta>

export const Desktop: Story = {}

export const Tablet: Story = { globals: tabletGlobals }

export const Wide: Story = { globals: wideGlobals }

export const Phone: Story = { globals: phoneGlobals }

/* Before the first page arrives. */
export const Loading: Story = { args: { status: 'loading' } }

/* The first page failed: the wall offers to try again. */
export const LoadError: Story = { args: { status: 'error' } }

export const Empty: Story = { args: { days: [] } }

/* The last page loaded and the next one failed: the foot of the wall offers a retry. */
export const MoreFailed: Story = { args: { more: 'failed' } }

export const Themes: Story = {
  args: { days: days.slice(2), more: 'exhausted' },
  parameters: { ...themeMatrixParameters, layout: 'padded' },
  render: props => (
    <ThemeMatrix frame>
      <MediaWallPage {...props} />
    </ThemeMatrix>
  ),
}
