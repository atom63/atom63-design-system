import { Button, LoadMoreTrigger } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

export const figures: ComponentFigures = {
  anatomy: <LoadMoreTrigger className="w-full" onRetry={() => {}} state="failed" />,
  // The spinner takes the icon's place while the next page loads.
  parts: { spinner: null },
  base: <LoadMoreTrigger state="rest" />,
  states: {
    custom: (
      <LoadMoreTrigger state="rest">
        <Button size="sm" variant="outline">
          Show 20 more
        </Button>
      </LoadMoreTrigger>
    ),
    exhausted: <LoadMoreTrigger state="exhausted" />,
    failed: <LoadMoreTrigger onRetry={() => {}} state="failed" />,
    hidden: (
      <div className="w-full text-center text-sm text-muted-foreground">
        The last row of the list
        <LoadMoreTrigger state="hidden" />
      </div>
    ),
    loading: <LoadMoreTrigger state="loading" />,
  },
}
