import type { Meta, StoryObj } from '@storybook/react-vite'

import {
  landmarkParameters,
  phoneGlobals,
  tabletGlobals,
  ThemeMatrix,
  themeMatrixParameters,
  wideGlobals,
} from '../../story-matrix'
import { type Collection, CollectionsPage } from './collections-page'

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
const hue = (index: number) => hues[index % hues.length] ?? 'gray'

const collection = (
  id: string,
  title: string,
  offset: number,
  projects: readonly (readonly [string, string])[],
  covers = 4
): Collection => ({
  covers: Array.from({ length: covers }, (_, i) => (
    <Picture hue={hue(offset + i)} key={i} shape={offset + i} />
  )),
  href: `#c/${id}`,
  id,
  projects: projects.map(([name, description], i) => ({
    description,
    href: `#p/${id}-${i}`,
    id: `${id}-${i}`,
    thumbnail: <Picture hue={hue(offset + i)} shape={offset + i} />,
    title: name,
  })),
  summary: `${projects.length} ${projects.length === 1 ? 'project' : 'projects'}`,
  title,
})

const collections: Collection[] = [
  collection('posters', 'Posters', 0, [
    ['Winter series', '24 pictures · Step 3 of 4'],
    ['Type specimens', '12 pictures · Step 1 of 4'],
    ['Night market', '36 pictures · Published'],
  ]),
  collection('covers', 'Album covers', 3, [
    ['Low tide', '18 pictures · Step 2 of 4'],
    ['Signal and noise', '9 pictures · Step 4 of 4'],
  ]),
  collection('stills', 'Film stills', 5, [['Harbour, 6 am', '41 pictures · Published']]),
  collection('sketches', 'Sketches', 7, [['Hands', '3 pictures · Step 1 of 4']], 3),
]

const meta = {
  title: 'Templates/Pages/Collections page',
  component: CollectionsPage,
  parameters: { ...landmarkParameters, layout: 'fullscreen' },
  args: { collections, onRetry: () => undefined },
} satisfies Meta<typeof CollectionsPage>

export default meta

type Story = StoryObj<typeof meta>

export const Desktop: Story = {}

export const Tablet: Story = { globals: tabletGlobals }

export const Wide: Story = { globals: wideGlobals }

export const Phone: Story = { globals: phoneGlobals }

/* Before the first page arrives. */
export const Loading: Story = { args: { status: 'loading' } }

/* The collections failed to load: the page offers to try again. */
export const LoadError: Story = { args: { status: 'error' } }

export const Empty: Story = { args: { collections: [] } }

export const Themes: Story = {
  args: { collections: collections.slice(0, 2) },
  parameters: { ...themeMatrixParameters, layout: 'padded' },
  render: props => (
    <ThemeMatrix frame>
      <CollectionsPage {...props} />
    </ThemeMatrix>
  ),
}
