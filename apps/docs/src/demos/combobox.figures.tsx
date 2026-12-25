import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxGroupLabel,
  ComboboxInput,
  type ComboboxInputProps,
  ComboboxItem,
  ComboboxList,
  ComboboxSeparator,
} from '@atom63/ui-react'
import type { ReactNode } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

const HIGHLIGHTED = { 'data-highlighted': '' }
const TEAM = ['Ana Duarte', 'Ben Okafor', 'Chloe Martin']

/**
 * The popup's plate, drawn in place. An open popup hides the rest of the page from assistive
 * technology, so a figure can't hold one: the list is inline, and the parts in it are the real ones.
 */
function Plate({ children }: { children: ReactNode }) {
  return (
    <span className="a63-Autocomplete-surface a63-Menu-popup mt-tight">
      <span className="a63-Autocomplete-popup block w-full">{children}</span>
    </span>
  )
}

function Closed({ disabled, ...props }: ComboboxInputProps) {
  return (
    <Combobox defaultValue="Ana Duarte" disabled={disabled} items={TEAM}>
      <ComboboxInput aria-label="Reviewer" data-figure-target="composed" {...props} />
    </Combobox>
  )
}

function Open({
  chosen,
  highlighted,
  query,
}: {
  chosen?: string
  highlighted?: boolean
  query?: string
}) {
  return (
    <div className="grid w-full grid-cols-1 content-start">
      <Combobox
        defaultValue={chosen}
        filter={null}
        inline
        inputValue={query ?? chosen ?? ''}
        items={query ? [] : TEAM}
        open
      >
        <ComboboxInput aria-label="Reviewer" placeholder="Add a teammate" />
        <Plate>
          <ComboboxEmpty>Nobody by that name.</ComboboxEmpty>
          <ComboboxList>
            {(name: string, index: number) => (
              <ComboboxItem
                key={name}
                value={name}
                {...(highlighted && index === 0 ? HIGHLIGHTED : null)}
              >
                {name}
              </ComboboxItem>
            )}
          </ComboboxList>
        </Plate>
      </Combobox>
    </div>
  )
}

/** The two fields, for one value and for several, with the list of the second open. */
const anatomy = (
  <div className="grid w-full max-w-xs grid-cols-1 content-start gap-group">
    <Combobox defaultValue="Ana Duarte" items={TEAM}>
      <ComboboxInput aria-label="Owner" showClear />
    </Combobox>
    <div className="grid grid-cols-1">
      <Combobox defaultValue={['Ana Duarte']} items={TEAM} multiple inline open>
        <ComboboxChips>
          <ComboboxChip>Ana Duarte</ComboboxChip>
          <ComboboxChipsInput aria-label="Reviewers" />
        </ComboboxChips>
        <Plate>
          <ComboboxList>
            <ComboboxGroup>
              <ComboboxGroupLabel>Design</ComboboxGroupLabel>
              <ComboboxItem value="Ana Duarte">Ana Duarte</ComboboxItem>
              <ComboboxItem value="Ben Okafor">Ben Okafor</ComboboxItem>
            </ComboboxGroup>
            <ComboboxSeparator />
            <ComboboxGroup>
              <ComboboxGroupLabel>Engineering</ComboboxGroupLabel>
              <ComboboxItem value="Chloe Martin">Chloe Martin</ComboboxItem>
            </ComboboxGroup>
          </ComboboxList>
        </Plate>
      </Combobox>
    </div>
  </div>
)

export const figures: ComponentFigures = {
  anatomy,
  base: <Closed />,
  // The empty line takes the place of the items.
  parts: {
    popup: '.a63-Autocomplete-popup',
    positioner: null,
    clear: 'button[aria-label="Clear"]',
    empty: null,
    root: null,
    trigger: 'button[aria-haspopup]',
  },
  stateLayout: 'pair',
  states: {
    disabled: <Closed disabled />,
    empty: <Open query="Zoe" />,
    highlighted: <Open highlighted />,
    invalid: <Closed invalid />,
    open: <Open />,
    selected: <Open chosen="Ben Okafor" />,
  },
}
