import { Button, CopyButton } from '@atom63/ui-react'
import {
  type AppMenu,
  AppMenubar,
  useAppShortcuts,
  Window,
  WindowBody,
  WindowMenubar,
  WindowTitleBar,
} from '@atom63/ui-react/desktop'
import {
  type OsSystem,
  resolveOs,
  resolveTheme,
  THEME_OPTIONS,
  type ThemeId,
} from '@atom63/ui-react/theme'
import { UIProvider } from '@atom63/ui-react'
import { platformCommands } from '@atom63/ui-foundation'
import { Link, useNavigate } from '@tanstack/react-router'
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DOC_AREA_IDS, DOC_AREA_LABELS } from '../../lib/doc-pages'
import { pathForDoc, pathForSlug } from '../../lib/doc-routing'
import { site } from '../../lib/site-meta'
import { MODE_STORAGE_KEY, useTheme } from '../../theme'
import { useSiteAppearance } from '../appearance/site-appearance'
import { DeskStage } from './desk-stage'
import { HABIT_NOTES, HABITS } from './habits'
import { HabitsSwitch } from './knob/habits-switch'
import { LookKnob } from './knob/look-knob'
import './landing.css'
import { INSTALL_COMMAND, LINKS } from './links'
import { NewTabLink } from './new-tab-link'
import {
  HabitsSection,
  LooksSection,
  Os63Section,
  PackageSection,
  StartSection,
  TuneSection,
} from './sections'
import { prefersReducedMotion, trackPresses, turn } from './turn'

interface Shown {
  look: ThemeId
  mode: 'dark' | 'light'
  os: OsSystem
}

/** What every visitor is served, before the browser says who they are. */
const SERVED: Shown = { look: 'modern', mode: 'dark', os: 'macos' }

/** The look and habits on screen, a way to change them, and the way back. They are the whole site's. */
function useShown() {
  const { controller, hydrated, isFirstVisit, preview } = useSiteAppearance()
  const { isDark, setTheme } = useTheme()
  const { state, update } = controller
  const shown: Shown = hydrated
    ? { look: resolveTheme(state), mode: isDark ? 'dark' : 'light', os: resolveOs(state.os) }
    : SERVED
  const latest = useRef(shown)
  latest.current = shown
  const [history, setHistory] = useState<{ future: Shown[]; past: Shown[] }>({
    future: [],
    past: [],
  })

  const show = useCallback(
    (next: Shown) =>
      turn(next.os === latest.current.os ? 'look' : 'habits', () =>
        // The look is saved by its own name: as `system` it would change with the habits.
        update({ mode: next.mode, os: next.os, theme: next.look })
      ),
    [update]
  )

  const set = useCallback(
    (next: Partial<Shown>) => {
      const from = latest.current
      setHistory(({ past }) => ({ future: [], past: [...past, from] }))
      show({ ...from, ...next })
    },
    [show]
  )

  const undo = () => {
    const back = history.past.at(-1)
    if (!back) return
    setHistory({ future: [shown, ...history.future], past: history.past.slice(0, -1) })
    show(back)
  }
  const redo = () => {
    const [next, ...future] = history.future
    if (!next) return
    setHistory({ future, past: [...history.past, shown] })
    show(next)
  }

  // A first visit opens by turning both controls once, which says what they do. Nothing is saved,
  // and the first press or key stops it.
  useEffect(() => {
    if (!hydrated || !isFirstVisit || prefersReducedMotion()) return
    if (typeof document.startViewTransition !== 'function') return
    const turns = [
      setTimeout(() => turn('look', () => preview({ theme: 'aqua' })), 1100),
      setTimeout(
        () =>
          turn('habits', () =>
            preview({ os: latest.current.os === 'macos' ? 'windows' : 'macos' })
          ),
        2600
      ),
    ]
    const stop = () => turns.forEach(clearTimeout)
    window.addEventListener('pointerdown', stop, true)
    window.addEventListener('keydown', stop, true)
    return () => {
      stop()
      window.removeEventListener('pointerdown', stop, true)
      window.removeEventListener('keydown', stop, true)
    }
  }, [hydrated, isFirstVisit, preview])

  // Without a saved mode the homepage is light, unless the visitor's system is dark. index.html
  // paints the same before this runs.
  useEffect(() => {
    try {
      if (
        window.localStorage.getItem(MODE_STORAGE_KEY) === null &&
        !window.matchMedia('(prefers-color-scheme: dark)').matches
      )
        setTheme('light')
    } catch {
      // No storage: the site's own default stands.
    }
  }, [setTheme])

  return {
    canRedo: history.future.length > 0,
    canUndo: history.past.length > 0,
    redo,
    set,
    shown,
    undo,
  }
}

const openPage = (url: string) => () => {
  window.open(url, '_blank', 'noopener')
}

function useMenus({
  canRedo,
  canUndo,
  redo,
  set,
  shown: { look, mode, os },
  undo,
}: ReturnType<typeof useShown>): AppMenu[] {
  const navigate = useNavigate()
  return [
    {
      id: 'atom63',
      items: [
        ...DOC_AREA_IDS.map(area => ({
          id: area,
          label: DOC_AREA_LABELS[area],
          run: () => void navigate({ to: pathForDoc(area) }),
        })),
        'separator',
        { id: 'os63', label: 'Open OS63', run: openPage(LINKS.os63) },
        { id: 'github', label: 'GitHub', run: openPage(site.repository) },
        { id: 'npm', label: 'npm', run: openPage(LINKS.npm) },
      ],
      label: 'Atom63',
      title: <b>Atom63</b>,
    },
    {
      id: 'edit',
      items: [
        { disabled: !canUndo, id: 'undo', keys: platformCommands.undo, label: 'Undo', run: undo },
        { disabled: !canRedo, id: 'redo', keys: platformCommands.redo, label: 'Redo', run: redo },
      ],
      label: 'Edit',
    },
    {
      id: 'look',
      items: [
        ...THEME_OPTIONS.map(({ id, name }) => ({
          checked: id === look,
          id,
          label: name,
          run: () => set({ look: id }),
        })),
        'separator',
        {
          checked: mode === 'dark',
          id: 'dark',
          label: 'Dark mode',
          run: () => set({ mode: mode === 'dark' ? 'light' : 'dark' }),
        },
      ],
      label: 'Look',
    },
    {
      id: 'habits',
      items: HABITS.map(({ id, name }) => ({
        checked: id === os,
        id: `habits-${id}`,
        label: name,
        run: () => set({ os: id }),
      })),
      label: 'Habits',
    },
  ]
}

/** The homepage: the page is a window of the design system, and its two knobs are the product. */
/** Closing the window takes the focused button with it, so the one that opens it again gets focus. */
const focusOnArrival = (button: HTMLElement | null) => button?.focus()

export function LandingPage() {
  const view = useShown()
  const menus = useMenus(view)
  const { set, shown } = view
  const { look, mode, os } = shown
  const [isOpen, setOpen] = useState(true)
  const [isMaximized, setMaximized] = useState(false)
  useAppShortcuts(menus)
  useEffect(trackPresses, [])

  const setLook = useCallback((next: ThemeId) => set({ look: next }), [set])
  const setOs = useCallback((next: OsSystem) => set({ os: next }), [set])
  const appearance = useMemo(() => `${look} ${mode}`, [look, mode])

  return (
    <UIProvider className="landing landing-wall" data-look={look} os={os} theme={look}>
      <a className="landing-skip" href="#design-system-main">
        Skip to content
      </a>
      {os === 'macos' && (
        <div className="landing-top-bar landing-main-menu">
          <AppMenubar aria-label="Atom63" menus={menus} />
        </div>
      )}
      <div className="landing-desk" data-maximized={isMaximized || undefined}>
        {isOpen ? (
          <Window className="landing-window" maximized={isMaximized}>
            <WindowTitleBar
              onClose={() => setOpen(false)}
              onMaximize={() => setMaximized(current => !current)}
              onMinimize={() => setOpen(false)}
              title={<span className="landing-title">Atom63 design system</span>}
            />
            <WindowMenubar aria-label="Atom63" className="landing-main-menu" menus={menus} />
            <WindowBody className="landing-body" id="design-system-main" tabIndex={-1}>
              <main>
                <header className="landing-hero">
                  <div className="landing-copy">
                    <h1>
                      One React app.
                      <br />
                      Any look.
                      <br />
                      Mac or Windows habits.
                    </h1>
                    <p className="landing-lede">
                      Atom63 is a React design system that keeps how an app looks apart from how it
                      behaves. Turn the knob, throw the switch: this page is built with it.
                    </p>
                    <div className="landing-actions">
                      <Button
                        nativeButton={false}
                        render={<Link to={pathForSlug('start-installation')} />}
                        size="lg"
                        variant="primary"
                      >
                        Get started
                      </Button>
                      <Button
                        nativeButton={false}
                        render={<NewTabLink href={LINKS.os63} />}
                        size="lg"
                        variant="outline"
                      >
                        Open OS63
                      </Button>
                    </div>
                    <div className="landing-install">
                      <code>
                        {INSTALL_COMMAND.split(' ').map((word, index) => (
                          <Fragment key={word}>
                            {index > 0 ? ' ' : null}
                            <span>{word}</span>
                          </Fragment>
                        ))}
                      </code>
                      <CopyButton
                        label="Copy the install command"
                        size="icon-sm"
                        value={INSTALL_COMMAND}
                        variant="ghost"
                      />
                    </div>
                  </div>
                  <div className="landing-deck">
                    <div className="landing-controls">
                      <LookKnob appearance={appearance} look={look} onChange={setLook} />
                      <HabitsSwitch
                        appearance={appearance}
                        label="Habits"
                        look={look}
                        note={HABIT_NOTES[os]}
                        onChange={setOs}
                        os={os}
                      />
                    </div>
                    <code className="landing-provider">
                      {'<UIProvider '}
                      <span>
                        theme=<b>"{look}"</b>
                      </span>{' '}
                      <span>
                        os=<b>"{os}"</b>
                      </span>
                      {'>'}
                    </code>
                  </div>
                </header>
                <DeskStage look={look} os={os} />
                <HabitsSection appearance={appearance} look={look} onChange={setOs} os={os} />
                <LooksSection look={look} mode={mode} onChange={setLook} os={os} />
                <Os63Section />
                <TuneSection look={look} mode={mode} os={os} />
                <PackageSection />
                <StartSection look={look} os={os} />
              </main>
              <footer className="landing-foot">
                <p>
                  <b>Atom63</b> <span>MIT license. Public beta.</span>
                </p>
                <nav aria-label="Site">
                  {DOC_AREA_IDS.map(area => (
                    <Link key={area} to={pathForDoc(area)}>
                      {DOC_AREA_LABELS[area]}
                    </Link>
                  ))}
                  <a href={site.repository}>GitHub</a>
                  <a href={LINKS.npm}>npm</a>
                  <a href={LINKS.os63}>OS63</a>
                </nav>
              </footer>
            </WindowBody>
          </Window>
        ) : (
          <Button
            className="landing-reopen"
            onClick={() => setOpen(true)}
            ref={focusOnArrival}
            size="lg"
          >
            Open Atom63 again
          </Button>
        )}
      </div>
    </UIProvider>
  )
}
