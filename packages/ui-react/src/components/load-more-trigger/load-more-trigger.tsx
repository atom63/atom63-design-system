import {
  getCrossRendererContract,
  type LoadMoreTriggerState,
  type LoadMoreTriggerStateAlias,
  loadMoreTriggerStateAliases,
  type LoadMoreTriggerVariant,
  loadMoreTriggerContract,
} from '@atom63/ui-foundation'
import { AlertCircle, CheckCircle, LoaderCircle } from 'lucide-react'
import { forwardRef, type ReactNode } from 'react'

import { cn } from '../../lib/cn'

export type { LoadMoreTriggerState, LoadMoreTriggerVariant }

export interface LoadMoreTriggerProps {
  children?: ReactNode
  className?: string
  exhaustedMessage?: string
  failedMessage?: string
  hasMore?: boolean
  idleMessage?: string
  isLoading?: boolean
  loadingMessage?: string
  onRetry?: () => void
  retryLabel?: string
  /** `idle` is the earlier name of `rest` and still accepted. */
  state?: Exclude<LoadMoreTriggerState, 'custom'> | LoadMoreTriggerStateAlias
  variant?: LoadMoreTriggerVariant
}

const stateTones = getCrossRendererContract('load-more-trigger').stateTones

/* LoadMoreTrigger — a sentinel row for infinite scroll, ported from prod
   @atom63/ui. It shows only while there's more to load (or a load is in
   flight); the consumer wires an IntersectionObserver to the forwarded ref to
   fire the fetch when the row scrolls into view. The row is one live region
   that stays mounted (empty while hidden, with no ref), so a change of state
   only changes its text and screen readers announce it. */
export const LoadMoreTrigger = forwardRef<HTMLDivElement, LoadMoreTriggerProps>(
  (
    {
      children,
      className,
      exhaustedMessage = 'All items loaded',
      failedMessage = 'Couldn’t load more',
      hasMore,
      idleMessage = 'Scroll down to load more',
      isLoading,
      loadingMessage = 'Loading more...',
      onRetry,
      retryLabel = 'Retry',
      state,
      variant = loadMoreTriggerContract.defaultVariant,
    },
    ref
  ) => {
    const resolvedState =
      (state === 'idle' ? loadMoreTriggerStateAliases[state] : state) ??
      (isLoading ? 'loading' : hasMore ? 'rest' : 'hidden')
    const isHidden = resolvedState === 'hidden'

    if (children && !isHidden) {
      return (
        <div
          className={cn('a63-LoadMoreTrigger', className)}
          data-state="custom"
          data-slot="load-more-trigger"
          data-variant={variant}
          ref={ref}
        >
          {children}
        </div>
      )
    }

    const tone = isHidden ? undefined : (stateTones[resolvedState] ?? 'neutral')

    return (
      <div
        aria-live="polite"
        className={cn('a63-LoadMoreTrigger', className)}
        data-has-message={isHidden ? undefined : ''}
        data-state={resolvedState}
        data-slot="load-more-trigger"
        data-tone={tone}
        data-variant={variant}
        ref={isHidden ? undefined : ref}
        role="status"
      >
        {isHidden ? null : (
          <div
            className="a63-LoadMoreTrigger-message"
            data-slot="load-more-trigger-message"
            data-variant={variant}
          >
            {resolvedState === 'loading' ? (
              <span
                aria-hidden
                className="a63-LoadMoreTrigger-spinner"
                data-slot="load-more-trigger-spinner"
              >
                <LoaderCircle />
              </span>
            ) : null}
            {resolvedState === 'failed' ? (
              <AlertCircle
                aria-hidden
                className="a63-LoadMoreTrigger-icon"
                data-slot="load-more-trigger-icon"
              />
            ) : null}
            {resolvedState === 'exhausted' ? (
              <CheckCircle
                aria-hidden
                className="a63-LoadMoreTrigger-icon"
                data-slot="load-more-trigger-icon"
              />
            ) : null}
            <span>
              {resolvedState === 'loading'
                ? loadingMessage
                : resolvedState === 'failed'
                  ? failedMessage
                  : resolvedState === 'exhausted'
                    ? exhaustedMessage
                    : idleMessage}
            </span>
            {resolvedState === 'failed' && onRetry ? (
              <button
                className="a63-LoadMoreTrigger-action"
                data-slot="load-more-trigger-action"
                onClick={onRetry}
                type="button"
              >
                {retryLabel}
              </button>
            ) : null}
          </div>
        )}
      </div>
    )
  }
)

LoadMoreTrigger.displayName = 'LoadMoreTrigger'
