import { Button, Checkbox, DialogFooter } from '@atom63/ui-react'
import { Calendar } from '@atom63/ui-react/calendar'
import {
  type AppMenu,
  AppMenubar,
  Window,
  WindowBody,
  WindowMenubar,
  WindowSidebar,
  WindowTitleBar,
} from '@atom63/ui-react/desktop'
import type { OsSystem, ThemeId } from '@atom63/ui-react/theme'
import { platformCommands } from '@atom63/ui-foundation'
import { type ReactNode, useId, useState, useSyncExternalStore } from 'react'

interface Note {
  id: string
  list: readonly string[]
  text: string
  title: string
}

const LISBON: Note = {
  id: 'lisbon',
  list: ['Tram 28 before nine', 'Tile museum, closed Monday', 'Book Sunday lunch', 'Flat shoes'],
  text: 'Land Friday at noon. Keep the first afternoon empty, walk down to the river and eat early.',
  title: 'Lisbon, three days',
}

const NOTES: readonly Note[] = [
  LISBON,
  {
    id: 'dinner',
    list: [
      'Chickpeas, soak tonight',
      'Lemons',
      'Bread from the corner',
      'Ask a friend to bring ice',
    ],
    text: 'One big pot, nothing that needs watching. Two people do not eat pork.',
    title: 'Dinner for six',
  },
  {
    id: 'shelves',
    list: ['Measure studs', 'Oil, two coats', 'Order brackets'],
    text: 'The long wall takes three boards at 1,800 mm. Brackets go into the studs, not the plaster.',
    title: 'Studio shelves',
  },
  {
    id: 'books',
    list: ['The one about bridges', 'Salt', 'Maps of winter'],
    text: 'All three are due on the 14th.',
    title: 'Books to return',
  },
]

const noop = () => {}

/** Where landing.css leaves the sidebar out. The window then has to know, or its title makes room for one. */
const NARROW = '(max-width: 1000px)'
const onNarrowChange = (listener: () => void) => {
  const query = window.matchMedia(NARROW)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}
const isNarrowNow = () => window.matchMedia(NARROW).matches
const isNarrowServed = () => false

/** Every example has its own day, so the page is the same at build time and in the browser. */
const TODAY = new Date(2027, 0, 8)

/** A small desktop under the first screen: what the two controls change, in windows that work. */
export function DeskStage({ look, os }: { look: ThemeId; os: OsSystem }) {
  const [openId, setOpenId] = useState(LISBON.id)
  const [ticked, setTicked] = useState<ReadonlySet<string>>(() => new Set(['Tram 28 before nine']))
  const [isAsking, setAsking] = useState(true)
  const [day, setDay] = useState(TODAY)
  const note = NOTES.find(({ id }) => id === openId) ?? LISBON
  const questionId = useId()
  const isNarrow = useSyncExternalStore(onNarrowChange, isNarrowNow, isNarrowServed)

  const menus: AppMenu[] = [
    {
      id: 'file',
      items: [
        {
          id: 'close',
          keys: platformCommands.closeWindow,
          label: 'Close',
          run: () => setAsking(true),
        },
      ],
      label: 'File',
    },
    {
      id: 'format',
      items: [
        {
          id: 'tick',
          label: 'Tick everything',
          run: () => setTicked(current => new Set([...current, ...note.list])),
        },
        { id: 'clear', label: 'Clear ticks', run: () => setTicked(new Set()) },
      ],
      label: 'Format',
    },
  ]

  return (
    <section
      aria-label="A small desktop that follows the two controls"
      className="landing-wall landing-stage"
      data-look={look}
    >
      {os === 'macos' && (
        <div className="landing-stage-bar landing-stage-menu">
          <AppMenubar
            active={false}
            aria-label="Notes"
            menus={[
              {
                id: 'app',
                items: [{ id: 'about', label: 'About Notes' }],
                label: 'Notes',
                title: <b>Notes</b>,
              },
              ...menus,
            ]}
          />
        </div>
      )}
      <div className="landing-stage-in">
        <Window active={!isAsking} className="landing-notes">
          <WindowTitleBar
            onClose={() => setAsking(true)}
            onMaximize={noop}
            onMinimize={noop}
            title={<Title>Notes</Title>}
          />
          <WindowMenubar
            active={false}
            aria-label="Notes"
            className="landing-stage-menu"
            menus={menus}
          />
          {!isNarrow && (
            <WindowSidebar className="landing-notes-side">
              {NOTES.map(({ id, title }) => (
                <button
                  aria-current={id === note.id || undefined}
                  key={id}
                  onClick={() => setOpenId(id)}
                  type="button"
                >
                  {title}
                </button>
              ))}
            </WindowSidebar>
          )}
          <WindowBody className="landing-notes-body">
            <h2>{note.title}</h2>
            <p>{note.text}</p>
            <ul>
              {note.list.map(item => (
                <li key={item}>
                  <label>
                    <Checkbox
                      checked={ticked.has(item)}
                      onCheckedChange={checked =>
                        setTicked(current => {
                          const next = new Set(current)
                          if (checked) next.add(item)
                          else next.delete(item)
                          return next
                        })
                      }
                    />
                    {item}
                  </label>
                </li>
              ))}
            </ul>
          </WindowBody>
        </Window>

        {isAsking && (
          <Window active aria-describedby={questionId} className="landing-ask" role="group">
            <WindowTitleBar onClose={() => setAsking(false)} title={<Title>Notes</Title>} />
            <div className="landing-ask-in">
              <p id={questionId}>
                <b>Save changes to “{note.title}”?</b>
              </p>
              <p>They are lost if you don’t.</p>
              <DialogFooter variant="bare">
                <Button
                  className="landing-cancel"
                  onClick={() => setAsking(false)}
                  variant="outline"
                >
                  Cancel
                </Button>
                <Button className="landing-save" onClick={() => setAsking(false)} variant="primary">
                  Save
                </Button>
              </DialogFooter>
            </div>
          </Window>
        )}

        <Window active={false} className="landing-calendar">
          <WindowTitleBar
            onClose={noop}
            onMaximize={noop}
            onMinimize={noop}
            title={<Title>Calendar</Title>}
          />
          <div className="landing-calendar-in">
            <Calendar
              defaultMonth={TODAY}
              mode="single"
              onSelect={next => next && setDay(next)}
              selected={day}
              today={TODAY}
            />
          </div>
        </Window>
      </div>
    </section>
  )
}

/** A window's title as its own box, so a change of habits can carry it to its new place. */
function Title({ children }: { children: ReactNode }) {
  return <span className="landing-title">{children}</span>
}
