import { themes } from '@atom63/ui-foundation'
import {
  Button,
  PageTitle,
  PageTitleBack,
  ToggleGroup,
  ToggleGroupItem,
  UIProvider,
} from '@atom63/ui-react'
import '@atom63/ui-react/styles.css'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Ellipsis, Plus } from 'lucide-react'
import { useState } from 'react'

const actions = (
  <>
    <Button aria-label="New album" size="icon-sm" tone="muted" variant="ghost">
      <Plus aria-hidden="true" />
    </Button>
    <Button aria-label="More" size="icon-sm" tone="muted" variant="ghost">
      <Ellipsis aria-hidden="true" />
    </Button>
  </>
)

const rows = Array.from({ length: 30 }, (_, index) => `Album ${index + 1}`)

const meta = {
  title: 'UI React/PageTitle',
  component: PageTitle,
  argTypes: {
    display: { control: 'inline-radio', options: ['large', 'inline'] },
  },
  args: {
    back: <PageTitleBack href="#">Library</PageTitleBack>,
    display: 'large',
    meta: '30 albums',
    title: 'Albums',
    trailing: actions,
  },
  render: args => (
    // A scrolling screen takes keyboard focus so its list scrolls without a pointer.
    <div
      aria-label="Albums"
      className="h-[32rem] overflow-y-auto bg-[var(--a63-surface-page)]"
      role="region"
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scroll region takes focus so a keyboard can scroll it.
      tabIndex={0}
    >
      <PageTitle {...args} />
      <ul className="m-0 grid list-none grid-cols-1 gap-2 px-[var(--a63-page-gutter)] pb-6">
        {rows.map(row => (
          <li className="text-[var(--a63-text-primary)]" key={row}>
            {row}
          </li>
        ))}
      </ul>
    </div>
  ),
} satisfies Meta<typeof PageTitle>

export default meta

/* PageTitle is a phone screen's title: the stories render at phone width, and an
   export that ends in `Phone` is captured there by the visual test. */
const phone = { viewport: { value: 'a63-phone', isRotated: false } }
type Story = StoryObj<typeof meta>

/** Scroll the list: the large title passes under the bar, which then shows the title and its edge. */
export const Playground: Story = {}

/** The Playground at phone width, where PageTitle belongs. */
export const Phone: Story = { globals: phone }

/** `display="inline"`: only the bar, with the title in it, for a detail screen. */
export const InlinePhone: Story = {
  name: 'Inline',
  globals: phone,
  args: { display: 'inline', meta: undefined, title: 'Summer 2026' },
}

/** No back link and no actions: a top-level tab's screen. */
export const TopLevelPhone: Story = {
  name: 'Top level',
  globals: phone,
  args: { back: undefined, trailing: undefined },
}

/** A long title wraps in the large title and truncates in the bar. */
export const LongTitlePhone: Story = {
  name: 'Long title',
  globals: phone,
  args: { title: 'Photos from the family trip to the coast, summer 2026' },
}

const stickyRow =
  'sticky top-(--a63-page-title-bar-size) z-(--a63-layer-sticky) bg-[var(--a63-surface-page)] px-[var(--a63-page-gutter)] border-b border-[var(--a63-border-subtle)] pb-2'

function FilteredAlbums() {
  const [shown, setShown] = useState('all')
  return (
    <div
      aria-label="Albums"
      className="h-[32rem] overflow-y-auto bg-[var(--a63-surface-page)]"
      role="region"
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scroll region takes focus so a keyboard can scroll it.
      tabIndex={0}
    >
      <PageTitle
        back={<PageTitleBack href="#">Library</PageTitleBack>}
        meta="30 albums"
        title="Albums"
        trailing={actions}
      />
      <div className={stickyRow} data-row="">
        <ToggleGroup
          aria-label="Filter albums"
          onValueChange={next => {
            if (next[0]) setShown(next[0])
          }}
          size="sm"
          value={[shown]}
        >
          <ToggleGroupItem value="all">All</ToggleGroupItem>
          <ToggleGroupItem value="shared">Shared</ToggleGroupItem>
          <ToggleGroupItem value="mine">Mine</ToggleGroupItem>
        </ToggleGroup>
      </div>
      <ul className="m-0 grid list-none grid-cols-1 gap-2 px-[var(--a63-page-gutter)] py-3">
        {rows.map(row => (
          <li className="text-[var(--a63-text-primary)]" key={row}>
            {row}
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * A sticky row under the title: `top-(--a63-page-title-bar-size)` holds the filters right below the
 * bar. The row covers the bar's edge and draws its own, so the two read as one. Scrolled, to show it.
 */
export const StickyRowPhone: Story = {
  name: 'Sticky row',
  globals: phone,
  render: () => <FilteredAlbums />,
  play: async ({ canvasElement }) => {
    const row = canvasElement.querySelector('[data-row]')
    const bar = canvasElement.querySelector('[data-slot="page-title-bar"]')
    if (!row || !bar?.parentElement) throw new Error('Expected a title bar and a sticky row')
    row.parentElement?.scrollTo({ top: 200 })
    for (let attempt = 0; attempt < 50; attempt += 1) {
      if (bar.parentElement.hasAttribute('data-collapsed')) break
      await new Promise(resolve => setTimeout(resolve, 20))
    }
  },
}

export const RightToLeftPhone: Story = {
  name: 'Right to left',
  globals: phone,
  render: args => (
    <UIProvider dir="rtl">
      <PageTitle
        {...args}
        back={<PageTitleBack href="#">المكتبة</PageTitleBack>}
        title="الألبومات"
      />
    </UIProvider>
  ),
}

export const ThemesPhone: Story = {
  name: 'Themes',
  globals: phone,
  render: args => (
    <div className="grid grid-cols-1 gap-3">
      {themes.map(theme =>
        (['light', 'dark'] as const).map(mode => (
          <UIProvider key={`${theme}-${mode}`} mode={mode} theme={theme}>
            <div className="bg-[var(--a63-surface-page)]">
              <PageTitle {...args} meta={`${theme} / ${mode}`} />
            </div>
          </UIProvider>
        ))
      )}
    </div>
  ),
}
