import { type Theme, themes } from '@atom63/ui-foundation'
import { Button, SegmentedControl, Spinner, UIProvider } from '@atom63/ui-react'
import { THEME_OPTIONS } from '@atom63/ui-react/theme'
import { clsx } from 'clsx'
import { lazy, Suspense, useId, useState } from 'react'
import { useTheme } from '../../theme'
import { PaneContext } from './specimens/kit'
import {
  type ThemeSpecimenGroup,
  type ThemeSpecimenSet,
  themeSpecimenSets,
} from './theme-specimens'

type PaneMode = 'light' | 'dark'

const THEME_ITEMS = [
  { label: 'All', value: 'all' },
  ...themes.map(theme => ({ label: themeName(theme), value: theme })),
]

const SET_ITEMS = themeSpecimenSets.map(set => ({ label: set.title, value: set.id }))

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
      // The article around it breaks a long word anywhere; a component decides that for itself.
      className="doc-example-shell grid w-[calc(100%-2rem)] shrink-0 snap-start grid-cols-1 content-start gap-y-section rounded-lg bg-background p-inset font-(family-name:--a63-font-app) wrap-normal text-foreground @3xl:w-auto @3xl:grid-rows-subgrid"
      mode={mode}
      role="group"
      style={{ gridRow: `span ${group.specimens.length + 1}` }}
      theme={theme}
    >
      <PaneContext value={{ mode, theme }}>
        <p className="m-0 text-sm font-semibold">{label}</p>
        {group.specimens.map(({ covers, cuts, label: name, Specimen }) => (
          <div
            className="grid min-w-0 grid-cols-1 content-start gap-item"
            data-covers={covers.join(' ')}
            data-cuts={cuts}
            key={name}
          >
            <p className="m-0 text-xs font-semibold">{name}</p>
            <Specimen />
          </div>
        ))}
      </PaneContext>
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
        'scrollbar-reveal relative flex snap-x snap-mandatory scroll-px-item items-start gap-item overflow-x-auto overflow-y-hidden rounded-xl bg-muted p-item @3xl:grid @3xl:grid-cols-2 @3xl:items-stretch @3xl:gap-x-item @3xl:gap-y-section @3xl:overflow-visible',
        panes.length > 2 && '@6xl:grid-cols-3'
      )}
    >
      {panes.map(pane => (
        <ThemePane group={group} key={`${pane.theme}-${pane.mode}`} {...pane} />
      ))}
    </div>
  )
}

type Strips = ReadonlyArray<ReadonlyArray<{ mode: PaneMode; theme: Theme }>>

/* The groups of one set, once it has loaded. */
function SetGroups({ groups, strips }: { groups: readonly ThemeSpecimenGroup[]; strips: Strips }) {
  const id = useId()
  return (
    <>
      {groups.length > 1 ? (
        <nav aria-label="Component groups" className="-ms-3 hidden flex-wrap gap-tight xl:flex">
          {groups.map(group => (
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
      ) : null}
      {groups.map(group => (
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
    </>
  )
}

function lazySet({ load }: ThemeSpecimenSet) {
  return lazy(async () => {
    const groups = (await load()).default
    return {
      default: ({ strips }: { strips: Strips }) => <SetGroups groups={groups} strips={strips} />,
    }
  })
}

const SETS = themeSpecimenSets.map(set => ({ Groups: lazySet(set), id: set.id }))

/** Every theme on one page: the same components, group by group, in each theme's own look. */
export function ThemeReview() {
  const { isDark } = useTheme()
  const [shownSet, setShownSet] = useState('components')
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
      <div className="flex flex-wrap gap-item bg-background py-item xl:sticky xl:top-0 xl:z-sticky">
        <SegmentedControl
          aria-label="Components"
          items={SET_ITEMS}
          onValueChange={setShownSet}
          size="sm"
          value={shownSet}
        />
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
      <Suspense fallback={<Spinner aria-label="Loading components" />}>
        {SETS.map(({ Groups, id }) =>
          id === shownSet ? <Groups key={id} strips={strips} /> : null
        )}
      </Suspense>
    </div>
  )
}
