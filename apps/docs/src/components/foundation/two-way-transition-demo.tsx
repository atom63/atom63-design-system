import { Button, SegmentedControl, Switch } from '@atom63/ui-react'
import { ArrowLeft, ArrowUp, Clock, History, MessageSquare, Play, Search } from 'lucide-react'
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { FoundationPreviewHeader, FoundationPreviewPanel } from './preview-panel'

type View = 'list' | 'chat'
type Mode = 'two-way' | 'forward-only'

/** The Motion page's rule in milliseconds: exits on `fast`, entries on `normal`. */
const EXIT_MS = 150
const ENTER_MS = 250
const STAGGER_MS = 40
const SLOW_FACTOR = 5

const MODES = [
  { label: 'Both ways', value: 'two-way' },
  { label: 'Forward only', value: 'forward-only' },
]

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/**
 * A command list handing over to a chat and back, element by element. "Both
 * ways" gives every leaving element an exit and every arriving element an
 * entry in each direction; "Forward only" designs just the trip there, so the
 * way back is a hard cut.
 */
export function TwoWayTransitionDemo() {
  const [view, setView] = useState<View>('list')
  const [mode, setMode] = useState<Mode>('two-way')
  const [slow, setSlow] = useState(false)
  // The view on its way out, kept mounted as a layer while the next one enters.
  const [leaving, setLeaving] = useState<View | null>(null)
  // Bumped on every change so the arriving view's entries replay.
  const [pass, setPass] = useState(0)
  // Whether the arriving view animates in; false for the hard cut back.
  const [animateEntry, setAnimateEntry] = useState(false)
  const timers = useRef<number[]>([])
  const currentView = useRef<View>('list')
  const stageId = useId()

  const scale = slow ? SLOW_FACTOR : 1

  useEffect(
    () => () => {
      for (const timer of timers.current) window.clearTimeout(timer)
    },
    []
  )

  const clearTimers = () => {
    for (const timer of timers.current) window.clearTimeout(timer)
    timers.current = []
  }

  const go = (next: View) => {
    const from = currentView.current
    if (next === from) return
    currentView.current = next
    const reduced = prefersReducedMotion()
    const designed = mode === 'two-way' || next === 'chat'
    clearTimers()
    setPass(current => current + 1)
    setView(next)
    if (reduced || !designed) {
      setLeaving(null)
      setAnimateEntry(false)
      return
    }
    setAnimateEntry(true)
    setLeaving(from)
    // End the exit on a timer, not animationend, so nothing waits on an animation that never plays.
    timers.current.push(window.setTimeout(() => setLeaving(null), EXIT_MS * scale))
  }

  const playBothWays = () => {
    clearTimers()
    const start = currentView.current
    go(start === 'list' ? 'chat' : 'list')
    const settle = (EXIT_MS + ENTER_MS + STAGGER_MS * 3) * scale + 600
    timers.current.push(window.setTimeout(() => go(start), settle))
  }

  const timing = {
    '--two-way-exit': `${EXIT_MS * scale}ms`,
    '--two-way-enter': `${ENTER_MS * scale}ms`,
    '--two-way-stagger': `${STAGGER_MS * scale}ms`,
  } as CSSProperties

  return (
    <FoundationPreviewPanel>
      <FoundationPreviewHeader
        caption={`exit ${EXIT_MS}ms, no stagger · entry ${ENTER_MS}ms, ${STAGGER_MS}ms stagger · overlapped`}
      >
        Both directions, element by element
      </FoundationPreviewHeader>
      <div className="flex flex-wrap items-center gap-3 py-2">
        <SegmentedControl
          aria-label="Transition design"
          items={MODES}
          onValueChange={value => setMode(value === 'forward-only' ? 'forward-only' : 'two-way')}
          size="sm"
          value={mode}
        />
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <Switch checked={slow} onCheckedChange={setSlow} size="sm" />
          Slow motion (×{SLOW_FACTOR})
        </label>
        <Button
          aria-controls={stageId}
          className="ms-auto"
          onClick={playBothWays}
          size="sm"
          tone="muted"
          type="button"
          variant="ghost"
        >
          <Play aria-hidden />
          Play there and back
        </Button>
      </div>
      <div
        className="two-way-stage relative h-80 overflow-hidden rounded-xl bg-muted"
        id={stageId}
        style={timing}
      >
        {leaving ? (
          <div className="two-way-layer absolute inset-0" data-two-way-exit="" inert>
            <ViewContent onBack={() => {}} onOpen={() => {}} view={leaving} />
          </div>
        ) : null}
        <div
          className="two-way-layer absolute inset-0"
          data-two-way-animate={animateEntry ? '' : undefined}
          key={pass}
        >
          <ViewContent onBack={() => go('list')} onOpen={() => go('chat')} view={view} />
        </div>
      </div>
      <p className="mt-2 mb-0 text-xs leading-5 text-muted-foreground" role="status">
        {mode === 'two-way'
          ? 'Each element that leaves fades out together; each one that arrives rises in, top to bottom. The way back gets the same care as the way there.'
          : 'Only the trip to the chat is designed. Going back, the list cuts in with no entry, which reads as a glitch.'}
      </p>
    </FoundationPreviewPanel>
  )
}

function Enter({ children, index }: { children: ReactNode; index: number }) {
  return (
    <div className="two-way-enter" style={{ '--two-way-index': index } as CSSProperties}>
      {children}
    </div>
  )
}

function ViewContent({
  onBack,
  onOpen,
  view,
}: {
  onBack: () => void
  onOpen: () => void
  view: View
}) {
  return view === 'list' ? <CommandList onOpen={onOpen} /> : <Chat onBack={onBack} />
}

function Row({ icon, label, onClick }: { icon: ReactNode; label: string; onClick?: () => void }) {
  return (
    <button
      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-start text-sm text-foreground hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [&_svg]:size-4 [&_svg]:text-muted-foreground"
      onClick={onClick}
      type="button"
    >
      {icon}
      {label}
    </button>
  )
}

function CommandList({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="flex h-full flex-col gap-3 p-3">
      <Enter index={0}>
        <div className="flex items-center gap-2 rounded-lg bg-background px-3 py-2 text-sm text-muted-foreground">
          <Search aria-hidden className="size-4" />
          Ask or search…
        </div>
      </Enter>
      <Enter index={1}>
        <p className="m-0 px-2 pb-1 text-xs text-muted-foreground">Ask</p>
        <Row
          icon={<MessageSquare aria-hidden />}
          label="Ask Atom63 about this page"
          onClick={onOpen}
        />
        <Row icon={<History aria-hidden />} label="Continue last chat" onClick={onOpen} />
      </Enter>
      <Enter index={2}>
        <p className="m-0 px-2 pb-1 text-xs text-muted-foreground">Recent</p>
        <Row icon={<Clock aria-hidden />} label="Dialog" />
        <Row icon={<Clock aria-hidden />} label="Motion" />
      </Enter>
    </div>
  )
}

function Chat({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex h-full flex-col gap-3 p-3">
      <Enter index={0}>
        <Button onClick={onBack} size="sm" tone="muted" type="button" variant="ghost">
          <ArrowLeft aria-hidden />
          Back to search
        </Button>
      </Enter>
      <Enter index={1}>
        <p className="ms-auto mb-0 w-fit max-w-[80%] rounded-2xl bg-background px-3 py-2 text-sm text-foreground">
          How long should a dialog take to open?
        </p>
      </Enter>
      <Enter index={2}>
        <p className="m-0 max-w-[85%] text-sm leading-6 text-foreground">
          Use the overlay duration, 450ms, so the dialog reads as coming from its trigger.
        </p>
      </Enter>
      <div className="mt-auto">
        <Enter index={3}>
          <div className="flex items-center gap-2 rounded-lg bg-background py-1.5 ps-3 pe-1.5 text-sm text-muted-foreground">
            <span className="flex-1">Ask a follow-up…</span>
            <span className="flex size-7 items-center justify-center rounded-full bg-foreground text-background">
              <ArrowUp aria-hidden className="size-4" />
            </span>
          </div>
        </Enter>
      </div>
    </div>
  )
}
