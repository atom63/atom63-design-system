import { Container, PageSkeleton } from '@atom63/ui-react/layout'
import type { Meta, StoryObj } from '@storybook/react-vite'

/* PageSkeleton in a default-width frame: the list, card and grid variants. */
const meta = {
  title: 'UI React/PageSkeleton',
  component: PageSkeleton,
  parameters: { layout: 'fullscreen' },
  decorators: [
    Story => (
      <Container maxWidth="default">
        <Story />
      </Container>
    ),
  ],
} satisfies Meta<typeof PageSkeleton>

export default meta

type Story = StoryObj<typeof meta>

export const List: Story = { args: { count: 3 } }
export const Cards: Story = { args: { count: 3, variant: 'card', showFilters: false } }
export const Grid: Story = { args: { count: 6, variant: 'grid' } }
