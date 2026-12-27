import { Button, ChatStatus } from '@atom63/ui-react'
import { FileSearch } from 'lucide-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const startedAt = Date.now() - 8000

export const figures: ComponentFigures = {
  anatomy: (
    <div className="w-full max-w-80">
      <ChatStatus
        action={
          <Button size="sm" variant="outline">
            Stop
          </Button>
        }
        icon={<FileSearch />}
        startedAt={startedAt}
      >
        Reading the settings page
      </ChatStatus>
    </div>
  ),
  base: <ChatStatus>Reading the settings page</ChatStatus>,
  // The dots and the shimmer stand still under reduced motion, as they do in any still.
  states: { 'reduced-motion': null },
}
