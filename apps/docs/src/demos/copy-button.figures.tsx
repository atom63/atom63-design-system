import { Button, CopyButton, CopyButtonFeedback } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const LINK = 'https://atom63.io/join/k7f2-spring'

export const figures: ComponentFigures = {
  // The glyph and the check take turns in one cell, so the anatomy shows both turns.
  anatomy: (
    <div className="flex flex-col items-center gap-group">
      <CopyButton value={LINK} variant="outline">
        Copy link
      </CopyButton>
      <Button data-copied-turn="" size="sm" variant="outline">
        <CopyButtonFeedback copied>Copy link</CopyButtonFeedback>
      </Button>
    </div>
  ),
  anatomyZoom: 2,
  base: <CopyButton value={LINK} />,
  parts: {
    check: '[data-copied-turn] .a63-CopyButton-check',
    'check-stroke': '[data-copied-turn] .a63-AnimatedCheck-path',
    icon: '.a63-CopyButton .a63-CopyButton-icon',
  },
  states: {
    copied: (
      <Button aria-label="Copied" size="icon-sm" variant="ghost">
        <CopyButtonFeedback copied />
      </Button>
    ),
  },
}
