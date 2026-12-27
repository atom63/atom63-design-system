import { osSystems } from '@atom63/ui-foundation'
import { UIProvider } from '@atom63/ui-react'
import { SelectionBox, useListSelection } from '@atom63/ui-react/desktop'
import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactElement } from 'react'

const meta = {
  title: 'Desktop/List selection',
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const pictures = [
  'Beach',
  'Birthday',
  'Bridge',
  'Garden',
  'Harbour',
  'Kitchen',
  'Market',
  'Skyline',
].map(label => ({ id: label, label }))

const atStart = new Set(['Birthday', 'Bridge', 'Harbour'])

function Pictures({ layout, name }: { layout: 'grid' | 'list'; name: string }): ReactElement {
  const { getItemProps, listProps, selectionBox } = useListSelection({
    defaultSelectedIds: atStart,
    items: pictures,
    layout,
  })
  return (
    <div
      {...listProps}
      aria-label={name}
      className={
        layout === 'grid'
          ? 'border-border-subtle relative grid grid-cols-[repeat(auto-fill,minmax(6rem,1fr))] gap-item rounded-lg border p-inset select-none'
          : 'border-border-subtle relative grid grid-cols-1 gap-tight rounded-lg border p-item select-none'
      }
    >
      {pictures.map(({ id, label }) => (
        <div
          key={id}
          {...getItemProps(id)}
          className={[
            'cursor-default rounded-md px-3 text-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring aria-selected:bg-selected aria-selected:text-selected-foreground',
            layout === 'grid' ? 'py-3 text-center' : 'py-1.5',
          ].join(' ')}
        >
          {label}
        </div>
      ))}
      <SelectionBox box={selectionBox} />
    </div>
  )
}

/** A grid of icons with the habits of each system: Up and Down go to the item above or below. */
export const Grid: Story = {
  render: () => (
    <div className="grid w-[min(28rem,100vw-2rem)] grid-cols-1 gap-section">
      {osSystems.map(os => (
        <UIProvider key={os} os={os}>
          <Pictures layout="grid" name={`${os} pictures`} />
        </UIProvider>
      ))}
    </div>
  ),
}

/** Rows, such as a file browser's list view. */
export const List: Story = {
  render: () => (
    <UIProvider os="windows">
      <div className="w-[min(20rem,100vw-2rem)]">
        <Pictures layout="list" name="Pictures" />
      </div>
    </UIProvider>
  ),
}

const dragged = { height: 84, width: 220, x: 8, y: 8 }

/** The box while it is dragged, in the colour of each system. */
export const DraggedBox: Story = {
  render: () => (
    <div className="grid w-[min(28rem,100vw-2rem)] grid-cols-1 gap-section">
      {osSystems.map(os => (
        <UIProvider key={os} os={os}>
          <div className="border-border-subtle relative grid h-28 grid-cols-3 gap-item rounded-lg border p-inset text-center text-sm">
            {pictures.slice(0, 3).map(({ id, label }, index) => (
              <div
                key={id}
                className={
                  index < 2 ? 'rounded-md bg-selected py-3 text-selected-foreground' : 'py-3'
                }
              >
                {label}
              </div>
            ))}
            <SelectionBox box={dragged} />
          </div>
        </UIProvider>
      ))}
    </div>
  ),
}
