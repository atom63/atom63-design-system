import { type Theme, themes } from '@atom63/ui-foundation'
import { Button, SegmentedControl, UIProvider } from '@atom63/ui-react'
import { THEME_OPTIONS } from '@atom63/ui-react/theme'
import { clsx } from 'clsx'
import { useId, useState } from 'react'
import { THEME_RADIUS_SCALE } from '../../../../../packages/ui-react/src/components/story-probes'
import { useTheme } from '../../theme'
import { type ThemeSpecimenGroup, themeSpecimenGroups } from './theme-specimens'

type PaneMode = 'light' | 'dark'

const THEME_ITEMS = [
  { label: 'All', value: 'all' },
  ...themes.map(theme => ({ label: themeName(theme), value: theme })),
]

const MODE_ITEMS = [
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
  { label: 'Both', value: 'both' },
]

function themeName(theme: Theme): string {
  return THEME_OPTIONS.find(option => option.id === theme)?.name ?? theme
}

/*
 * One theme and mode. Beside other panes its rows sit on their shared grid lines (subgrid), so the
 * same component is at the same height in every theme.
 */
function ThemePane({
  group,
  mode,
  theme,
}: {
  group: ThemeSpecimenGroup
  mode: PaneMode
  theme: Theme
}) {
  const label = `${themeName(theme)}, ${mode}`
  return (
    <UIProvider
      aria-label={`${group.title} in ${label}`}
      // The docs route check leaves examples to Storybook, which audits each component on its own.
      className="doc-example-shell grid w-[calc(100%-2rem)] shrink-0 snap-start grid-cols-1 content-start gap-y-section rounded-lg bg-background p-inset font-(family-name:--a63-font-app) text-foreground @3xl:w-auto @3xl:grid-rows-subgrid"
      data-a63-radius={THEME_RADIUS_SCALE[theme]}
      mode={mode}
      role="group"
      style={{ gridRow: `span ${group.specimens.length + 1}` }}
      theme={theme}
    >
      <p className="m-0 text-sm font-semibold">{label}</p>
      {group.specimens.map(({ label: name, Specimen }) => (
        <div className="grid min-w-0 grid-cols-1 content-start gap-item" key={name}>
          <p className="m-0 text-xs font-medium text-muted-foreground">{name}</p>
          <Specimen />
        </div>
      ))}
    </UIProvider>
  )
}

/*
 * Side by side from 48rem; below it, a strip that swipes from one theme to the next. It is
 * `relative` so visually hidden text in a pane scrolls with the strip and never widens the page.
 */
function PaneStrip({
  group,
  panes,
}: {
  group: ThemeSpecimenGroup
  panes: ReadonlyArray<{ mode: PaneMode; theme: Theme }>
}) {
  return (
    <div
      className={clsx(
        'relative flex snap-x snap-mandatory scroll-px-item items-start gap-item overflow-x-auto overflow-y-hidden rounded-xl bg-muted p-item @3xl:grid @3xl:grid-cols-2 @3xl:items-stretch @3xl:gap-x-item @3xl:gap-y-section @3xl:overflow-visible',
        panes.length > 2 && '@6xl:grid-cols-4'
      )}
    >
      {panes.map(pane => (
        <ThemePane group={group} key={`${pane.theme}-${pane.mode}`} {...pane} />
      ))}
    </div>
  )
}

/** Every theme on one page: the same components, group by group, in each theme's own look. */
export function ThemeReview() {
  const id = useId()
  const { isDark } = useTheme()
  const [theme, setTheme] = useState('all')
  // Follows the site's mode until the reader picks one.
  const [pickedMode, setPickedMode] = useState<string | null>(null)
  const mode = pickedMode ?? (isDark ? 'dark' : 'light')

  const shownThemes = themes.filter(entry => theme === 'all' || entry === theme)
  const shownModes = (['light', 'dark'] as const).filter(entry => mode === 'both' || entry === mode)
  // One theme puts its modes side by side; several themes get a strip per mode.
  const strips =
    shownThemes.length === 1
      ? [shownThemes.flatMap(entry => shownModes.map(shown => ({ mode: shown, theme: entry })))]
      : shownModes.map(shown => shownThemes.map(entry => ({ mode: shown, theme: entry })))

  return (
    <div className="not-prose not-mdx flex flex-col gap-section pt-group" data-mdx-width="bleed">
      <nav aria-label="Component groups" className="-ms-3 hidden flex-wrap gap-tight xl:flex">
        {themeSpecimenGroups.map(group => (
          <Button
            key={group.id}
            nativeButton={false}
            // eslint-disable-next-line jsx-a11y/anchor-has-content -- Button renders its children into the link
            render={<a href={`#${group.id}`} />}
            size="sm"
            tone="muted"
            variant="ghost"
          >
            {group.title}
          </Button>
        ))}
      </nav>
      <div className="flex flex-wrap gap-item bg-background py-item xl:sticky xl:top-0 xl:z-10">
        <SegmentedControl
          aria-label="Theme"
          items={THEME_ITEMS}
          onValueChange={setTheme}
          size="sm"
          value={theme}
        />
        <SegmentedControl
          aria-label="Mode"
          items={MODE_ITEMS}
          onValueChange={setPickedMode}
          size="sm"
          value={mode}
        />
      </div>
      {themeSpecimenGroups.map(group => (
        <section
          aria-labelledby={`${id}-${group.id}`}
          className="@container flex scroll-mt-28 flex-col gap-group"
          id={group.id}
          key={group.id}
        >
          <h2 className="text-headline text-foreground" id={`${id}-${group.id}`}>
            {group.title}
          </h2>
          {strips.map(panes => (
            <PaneStrip
              group={group}
              key={panes.map(pane => `${pane.theme}-${pane.mode}`).join()}
              panes={panes}
            />
          ))}
        </section>
      ))}
    </div>
  )
}
