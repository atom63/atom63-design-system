import { Button, Kbd, MediaTile, Progress, Skeleton, Textarea } from '@atom63/ui-react'
import { ArrowLeft, ArrowRight, ImageOff, X } from 'lucide-react'
import { type ReactNode, useEffect, useId, useRef, useState } from 'react'

export const template = {
  id: 'media-decision',
  kind: 'block',
  title: 'Media decision',
  description:
    'One decision from a queue of generated pictures: the slot and the question, two to four labelled candidates to pick from, and the actions that choose one, reject them all or ask for a revision, each with a key.',
  category: 'media',
  tags: [
    'review',
    'decision',
    'candidates',
    'variations',
    'pick',
    'approve',
    'reject',
    'queue',
    'keyboard',
    'media',
  ],
  readiness: 'ready',
} as const

export interface MediaCandidate {
  id: string
  /** The candidate's name, under its picture: `v2 · bigger expression`. */
  label: string
  /** The picture. Give an `<img>` its `alt`. */
  media: ReactNode
  /** A second line under the label, such as the change from the last version. */
  note?: string
  /** `loading` while the picture renders; `failed` when it did not load, which takes it out of the choice. */
  status?: 'failed' | 'loading' | 'ready'
}

export interface MediaDecisionLabels {
  /** The main action, naming the choice: `Choose v2, next`. */
  choose: (label: string) => string
  /** The main action before anything is picked. */
  chooseNone: string
  exit: string
  failed: string
  next: string
  previous: string
  /** The queue's position for screen readers: `Decision 3 of 8`. */
  position: (index: number, count: number) => string
  reject: string
  revise: string
  revisePlaceholder: string
  reviseSend: string
  cancel: string
}

export interface MediaDecisionProps {
  candidates: readonly MediaCandidate[]
  /** The candidate picked so far, by id. Controlled by the page, which resets it per decision. */
  selected: string | null
  onSelectedChange: (id: string | null) => void
  onChoose: (id: string) => void
  onReject: () => void
  onRevise: (note: string) => void
  onExit?: () => void
  onPrevious?: () => void
  onNext?: () => void
  /** The decision's place in the queue, from 0. */
  index: number
  count: number
  /** The slot being decided: `Hero · mascot pose`. */
  title: string
  /** The agent's question about it. */
  prompt?: string
  /** Heading level of the title. */
  headingLevel?: 1 | 2
  labels?: Partial<MediaDecisionLabels>
}

const defaultLabels: MediaDecisionLabels = {
  cancel: 'Cancel',
  choose: label => `Choose ${label}, next`,
  chooseNone: 'Pick a candidate',
  exit: 'Exit review',
  failed: 'Did not load',
  next: 'Next decision',
  position: (index, count) => `Decision ${index + 1} of ${count}`,
  previous: 'Previous decision',
  reject: 'Reject all',
  revise: 'Request changes…',
  revisePlaceholder: 'What should change?',
  reviseSend: 'Send note',
}

/* Keys do nothing while the person types, or with a modifier held (browser and system shortcuts). */
function isTyping(event: KeyboardEvent) {
  const target = event.target
  return (
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    (target instanceof HTMLElement &&
      (target.isContentEditable || /^(input|select|textarea)$/i.test(target.tagName)))
  )
}

/*
 * The candidates are single-select toggles: pressing one picks it, pressing it
 * again clears the pick. The main action names what it will do, so the person
 * never chooses blind; rejecting needs no pick. Keys 1–4 pick, Enter chooses,
 * X rejects, R opens the note, ← → move along the queue. The page owns the
 * queue and the inspector; the block owns one decision.
 */
export function MediaDecision({
  candidates,
  count,
  headingLevel = 1,
  index,
  labels: labelOverrides,
  onChoose,
  onExit,
  onNext,
  onPrevious,
  onReject,
  onRevise,
  onSelectedChange,
  prompt,
  selected,
  title,
}: MediaDecisionProps) {
  const labels = { ...defaultLabels, ...labelOverrides }
  const titleId = useId()
  const noteId = useId()
  const [revising, setRevising] = useState(false)
  const [note, setNote] = useState('')
  const noteRef = useRef<HTMLTextAreaElement>(null)
  const Heading = headingLevel === 1 ? 'h1' : 'h2'
  const pickable = candidates.filter(candidate => (candidate.status ?? 'ready') === 'ready')
  const chosen = pickable.find(candidate => candidate.id === selected)

  useEffect(() => {
    if (revising) noteRef.current?.focus()
  }, [revising])

  /* The keys live on the window: a review is the whole screen, and focus may sit anywhere in it. */
  useEffect(() => {
    if (revising) return undefined
    const onKeyDown = (event: KeyboardEvent) => {
      if (isTyping(event) || event.defaultPrevented) return
      const key = event.key.toLowerCase()
      const digit = Number.parseInt(key, 10)
      if (digit >= 1 && digit <= candidates.length) {
        const candidate = candidates[digit - 1]
        if (candidate && (candidate.status ?? 'ready') === 'ready') {
          onSelectedChange(candidate.id)
          event.preventDefault()
        }
      } else if (key === 'enter' && chosen) {
        /* Enter on a focused button presses that button instead. */
        if (event.target instanceof HTMLButtonElement) return
        onChoose(chosen.id)
        event.preventDefault()
      } else if (key === 'x') {
        onReject()
        event.preventDefault()
      } else if (key === 'r') {
        setRevising(true)
        event.preventDefault()
      } else if (key === 'arrowleft' && onPrevious) {
        onPrevious()
        event.preventDefault()
      } else if (key === 'arrowright' && onNext) {
        onNext()
        event.preventDefault()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [candidates, chosen, onChoose, onNext, onPrevious, onReject, onSelectedChange, revising])

  const closeNote = () => {
    setRevising(false)
    setNote('')
  }

  return (
    <section
      aria-labelledby={titleId}
      className="gap-section @container flex w-full min-w-0 flex-col"
    >
      <div className="flex items-center gap-3">
        {onExit ? (
          <Button
            aria-label={labels.exit}
            onClick={onExit}
            size="icon-sm"
            tone="muted"
            variant="ghost"
          >
            <X aria-hidden />
          </Button>
        ) : null}
        <Progress
          aria-label={labels.position(index, count)}
          className="min-w-0 flex-1"
          max={count}
          value={index}
        />
        <span aria-hidden className="text-muted-foreground text-sm tabular-nums">
          {index + 1} / {count}
        </span>
        {onPrevious || onNext ? (
          <div className="gap-tight flex items-center">
            <Button
              aria-keyshortcuts="ArrowLeft"
              aria-label={labels.previous}
              disabled={!onPrevious}
              onClick={onPrevious}
              size="icon-sm"
              tone="muted"
              variant="ghost"
            >
              <ArrowLeft aria-hidden />
            </Button>
            <Button
              aria-keyshortcuts="ArrowRight"
              aria-label={labels.next}
              disabled={!onNext}
              onClick={onNext}
              size="icon-sm"
              tone="muted"
              variant="ghost"
            >
              <ArrowRight aria-hidden />
            </Button>
          </div>
        ) : null}
      </div>

      <header className="gap-item flex flex-col">
        <Heading className="text-foreground text-2xl font-semibold text-balance" id={titleId}>
          {title}
        </Heading>
        {prompt ? <p className="text-muted-foreground text-base text-pretty">{prompt}</p> : null}
      </header>

      <ul
        aria-label={title}
        className={
          candidates.length > 2
            ? 'gap-group grid grid-cols-2 @3xl:grid-cols-4'
            : 'gap-group grid grid-cols-2'
        }
      >
        {candidates.map((candidate, position) => {
          const status = candidate.status ?? 'ready'
          return (
            <li className="min-w-0" key={candidate.id}>
              <MediaTile
                aria-keyshortcuts={String(position + 1)}
                aspectRatio="3 / 4"
                corner={
                  <Kbd aria-hidden className="@max-md:hidden" size="sm">
                    {position + 1}
                  </Kbd>
                }
                description={status === 'failed' ? labels.failed : candidate.note}
                disabled={status !== 'ready'}
                label={candidate.label}
                media={
                  status === 'loading' ? (
                    <Skeleton className="size-full" />
                  ) : status === 'failed' ? (
                    <span className="text-muted-foreground bg-muted flex size-full items-center justify-center">
                      <ImageOff aria-hidden className="size-6" />
                    </span>
                  ) : (
                    candidate.media
                  )
                }
                onPressedChange={pressed => onSelectedChange(pressed ? candidate.id : null)}
                pressed={selected === candidate.id}
              />
            </li>
          )
        })}
      </ul>

      {revising ? (
        <form
          className="flex flex-col gap-3"
          onSubmit={event => {
            event.preventDefault()
            if (note.trim() === '') return
            onRevise(note.trim())
            closeNote()
          }}
        >
          <label className="sr-only" htmlFor={noteId}>
            {labels.revisePlaceholder}
          </label>
          <Textarea
            id={noteId}
            onChange={event => setNote(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Escape') closeNote()
            }}
            placeholder={labels.revisePlaceholder}
            ref={noteRef}
            value={note}
          />
          <div className="gap-item flex flex-wrap items-center justify-end">
            <Button onClick={closeNote} type="button" variant="outline">
              {labels.cancel}
            </Button>
            <Button disabled={note.trim() === ''} type="submit" variant="default">
              {labels.reviseSend}
            </Button>
          </div>
        </form>
      ) : (
        <div className="gap-item flex flex-wrap items-center">
          <Button
            aria-keyshortcuts="Enter"
            className="basis-full @md:basis-auto"
            disabled={!chosen}
            onClick={chosen ? () => onChoose(chosen.id) : undefined}
            variant="primary"
          >
            {chosen ? labels.choose(chosen.label) : labels.chooseNone}
          </Button>
          <Button
            aria-keyshortcuts="X"
            className="flex-1 @md:flex-none"
            onClick={onReject}
            variant="outline"
          >
            {labels.reject}
          </Button>
          <Button
            aria-keyshortcuts="R"
            className="flex-1 @md:flex-none"
            onClick={() => setRevising(true)}
            variant="outline"
          >
            {labels.revise}
          </Button>
        </div>
      )}
    </section>
  )
}
