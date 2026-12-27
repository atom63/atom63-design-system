import { FeedbackState, type FeedbackStateProps } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Recipes(props: FeedbackStateProps) {
  return <FeedbackState size="widget" {...props} />
}

const RETRY = [{ icon: 'refreshCw' as const, label: 'Try again', onClick: () => {} }]
const FAILED = new Error('Request timed out after 30 s')

export const figures: ComponentFigures = {
  anatomy: (
    <FeedbackState
      actions={RETRY}
      description="Your recipes are safe. Try again in a moment."
      error={FAILED}
      state="error"
      title="Couldn’t load recipes"
    />
  ),
  base: <Recipes description="Save one and it shows here." title="No recipes yet" />,
  stateLayout: 'pair',
  states: {
    error: (
      <Recipes
        description="Try again in a moment."
        error={FAILED}
        state="error"
        title="Couldn’t load recipes"
      />
    ),
    loading: <Recipes description="This takes a second." state="loading" title="Loading recipes" />,
    'no-results': <Recipes query="aubergene" state="no-results" title="No recipes" />,
    'not-found': (
      <Recipes description="It may have been deleted." state="not-found" title="Recipe not found" />
    ),
    offline: (
      <Recipes description="Reconnect to see new recipes." state="offline" title="You’re offline" />
    ),
    stale: (
      <Recipes description="Last updated at 9:12." state="stale" title="Showing saved recipes" />
    ),
    'signed-out': (
      <Recipes
        description="Sign in to see your recipes."
        state="signed-out"
        title="You’re signed out"
      />
    ),
    limit: (
      <Recipes
        description="Import more after 9:00 tomorrow."
        state="limit"
        title="Daily imports used"
      />
    ),
  },
}
