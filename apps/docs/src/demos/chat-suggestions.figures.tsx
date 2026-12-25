import { ChatSuggestions } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

/** The pointer and the keyboard reach one suggestion, not the group. */
function markFirst(group: HTMLDivElement | null) {
  group?.querySelector('button')?.setAttribute('data-figure-target', 'composed')
}

function Suggestions({ disabled }: { disabled?: boolean }) {
  return (
    <ChatSuggestions
      disabled={disabled}
      onSelect={() => {}}
      ref={markFirst}
      suggestions={['Plan a rainy Sunday', 'Dinner for six']}
    />
  )
}

export const figures: ComponentFigures = {
  anatomy: <Suggestions />,
  base: <Suggestions />,
  parts: { suggestion: '.a63-ChatSuggestion' },
  stateLayout: 'pair',
  states: { disabled: <Suggestions disabled /> },
}
