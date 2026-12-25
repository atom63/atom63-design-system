import { Kbd, SearchField } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

function Search({ disabled, query }: { disabled?: boolean; query?: string }) {
  return (
    <SearchField
      aria-label="Search projects"
      className="w-full"
      defaultValue={query}
      disabled={disabled}
      placeholder="Search projects"
    />
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <SearchField
      aria-label="Search projects"
      className="w-full"
      defaultValue="Spring"
      endAddon={<Kbd>⌘F</Kbd>}
      placeholder="Search projects"
    />
  ),
  base: <Search />,
  parts: {
    clear: '[data-slot="search-field"] button',
    input: '[data-slot="search-field"] input',
  },
  states: {
    disabled: <Search disabled />,
    'focus-visible': <Search />,
    query: <Search query="Spring" />,
  },
}
