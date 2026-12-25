import { Button } from '@atom63/ui-react'
import { Container } from '@atom63/ui-react/layout'
import { CheckCheck } from 'lucide-react'
import { type ReactNode, useState } from 'react'

import { EmptyState } from '../../blocks/empty-state/empty-state'
import { type MediaCandidate, MediaDecision } from '../../blocks/media-decision/media-decision'

export const template = {
  id: 'media-review-page',
  kind: 'page',
  title: 'Media review page',
  description:
    'Reviews a queue of generated pictures one decision at a time, full screen: the decision in the main column with an inspector beside it on wide screens (prompt, model, earlier versions), and a done state at the end of the queue.',
  category: 'media',
  tags: [
    'review',
    'approve',
    'decision queue',
    'candidates',
    'generated images',
    'inspector',
    'keyboard',
    'media',
  ],
  readiness: 'ready',
} as const

export interface ReviewDecision {
  id: string
  candidates: readonly MediaCandidate[]
  /** The inspector's rows: prompt, model, seed. */
  details: readonly { label: string; value: ReactNode }[]
  /** Earlier versions of the slot, oldest first, for the inspector. */
  history?: ReactNode
  prompt?: string
  title: string
}

export type ReviewOutcome =
  { kind: 'chosen'; candidate: string } | { kind: 'rejected' } | { kind: 'revise'; note: string }

export interface MediaReviewPageProps {
  decisions: readonly ReviewDecision[]
  /** Where the review starts; past the last decision shows the done state. */
  initialIndex?: number
  onDecide?: (decision: string, outcome: ReviewOutcome) => void
  onExit?: () => void
}

/*
 * The page owns the queue: which decision shows, the pick within it (reset
 * when the decision changes) and the move to the next one after each outcome.
 * A product sends the outcome to its agent in `onDecide`. The inspector is
 * secondary, so below the `lg` page width it drops away and the decision
 * takes the whole screen.
 */
export function MediaReviewPage({
  decisions,
  initialIndex = 0,
  onDecide,
  onExit,
}: MediaReviewPageProps) {
  const [index, setIndex] = useState(initialIndex)
  const [selected, setSelected] = useState<string | null>(null)
  const decision = decisions[index]

  const go = (next: number) => {
    setIndex(Math.max(0, Math.min(next, decisions.length)))
    setSelected(null)
  }
  const decide = (outcome: ReviewOutcome) => {
    if (decision) onDecide?.(decision.id, outcome)
    go(index + 1)
  }

  if (!decision) {
    return (
      <main className="flex min-h-dvh items-center justify-center p-6">
        <EmptyState
          action={
            <Button onClick={onExit} variant="default">
              Back to the board
            </Button>
          }
          description={`You made all ${decisions.length} decisions. The agent picks up from your choices and notes.`}
          headingLevel={2}
          icon={<CheckCheck aria-hidden />}
          secondaryAction={
            <Button onClick={() => go(0)} variant="outline">
              Review again
            </Button>
          }
          title="Queue cleared"
        />
      </main>
    )
  }

  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <main className="min-w-0 flex-1">
        <Container maxWidth="default" padding="all">
          <MediaDecision
            candidates={decision.candidates}
            count={decisions.length}
            index={index}
            key={decision.id}
            onChoose={candidate => decide({ candidate, kind: 'chosen' })}
            onExit={onExit}
            onNext={index < decisions.length - 1 ? () => go(index + 1) : undefined}
            onPrevious={index > 0 ? () => go(index - 1) : undefined}
            onReject={() => decide({ kind: 'rejected' })}
            onRevise={note => decide({ kind: 'revise', note })}
            onSelectedChange={setSelected}
            prompt={decision.prompt}
            selected={selected}
            title={decision.title}
          />
        </Container>
      </main>
      <aside
        aria-label="Decision details"
        className="border-border gap-section flex flex-col border-s p-6 max-lg:hidden lg:w-80 lg:shrink-0"
      >
        <dl className="gap-group grid grid-cols-1 text-sm">
          {decision.details.map(row => (
            <div className="gap-tight flex min-w-0 flex-col" key={row.label}>
              <dt className="text-muted-foreground text-xs">{row.label}</dt>
              <dd className="text-foreground break-words">{row.value}</dd>
            </div>
          ))}
        </dl>
        {decision.history ? (
          <section aria-labelledby={`${decision.id}-history`} className="gap-item flex flex-col">
            <h2 className="text-muted-foreground text-xs" id={`${decision.id}-history`}>
              Earlier versions
            </h2>
            {decision.history}
          </section>
        ) : null}
      </aside>
    </div>
  )
}
