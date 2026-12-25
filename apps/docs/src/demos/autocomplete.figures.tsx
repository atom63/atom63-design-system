import {
  Autocomplete,
  AutocompleteCollection,
  AutocompleteEmpty,
  AutocompleteGroup,
  AutocompleteGroupLabel,
  AutocompleteInput,
  type AutocompleteInputProps,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteSeparator,
  AutocompleteStatus,
} from '@atom63/ui-react'
import { MapPin } from 'lucide-react'
import { Fragment, type ReactNode } from 'react'
import type { ComponentFigures } from '../components/figures/figure-types'

const HIGHLIGHTED = { 'data-highlighted': '' }
const PLACES = ['Porto, Portugal', 'Portland, United States']
const REGIONS = [
  { items: ['Porto', 'Portimão'], region: 'Portugal' },
  { items: ['Portofino'], region: 'Italy' },
]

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

function Closed({ query, ...props }: AutocompleteInputProps & { query?: string }) {
  return (
    <Autocomplete defaultValue={query} items={PLACES}>
      <AutocompleteInput
        aria-label="Place"
        data-figure-target="composed"
        placeholder="A city or a place"
        {...props}
      />
    </Autocomplete>
  )
}

function Open({
  highlighted,
  loading,
  query = 'Port',
}: {
  highlighted?: boolean
  loading?: boolean
  query?: string
}) {
  return (
    <div className="grid w-full grid-cols-1 content-start">
      <Autocomplete defaultValue={query} items={loading ? [] : PLACES} inline open>
        <AutocompleteInput aria-label="Place" />
        <Plate>
          {loading ? (
            <AutocompleteStatus>Searching the map…</AutocompleteStatus>
          ) : (
            <AutocompleteEmpty>No place by that name.</AutocompleteEmpty>
          )}
          <AutocompleteList>
            {(place: string, index: number) => (
              <AutocompleteItem
                key={place}
                value={place}
                {...(highlighted && index === 0 ? HIGHLIGHTED : null)}
              >
                {place}
              </AutocompleteItem>
            )}
          </AutocompleteList>
        </Plate>
      </Autocomplete>
    </div>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <div className="grid w-full max-w-xs grid-cols-1 content-start">
      <Autocomplete defaultValue="Port" items={REGIONS} inline open>
        <AutocompleteInput
          aria-label="Place"
          showClear
          showTrigger
          startAddon={<MapPin aria-hidden />}
        />
        <Plate>
          <AutocompleteStatus>3 places</AutocompleteStatus>
          <AutocompleteList>
            {({ items, region }: (typeof REGIONS)[number], index: number) => (
              <Fragment key={region}>
                {index > 0 ? <AutocompleteSeparator /> : null}
                <AutocompleteGroup items={items}>
                  <AutocompleteGroupLabel>{region}</AutocompleteGroupLabel>
                  <AutocompleteCollection>
                    {(place: string) => (
                      <AutocompleteItem key={place} value={place}>
                        {place}
                      </AutocompleteItem>
                    )}
                  </AutocompleteCollection>
                </AutocompleteGroup>
              </Fragment>
            )}
          </AutocompleteList>
        </Plate>
      </Autocomplete>
    </div>
  ),
  base: <Closed />,
  parts: {
    popup: '.a63-Autocomplete-popup',
    positioner: null,
    clear: 'button[aria-label="Clear"]',
    collection: null,
    // The empty line takes the place of the suggestions, and the hint that of the query.
    empty: null,
    placeholder: null,
    root: '.a63-InputGroup',
    row: null,
    trigger: 'button[aria-label="Show suggestions"]',
    value: null,
  },
  stateLayout: 'pair',
  states: {
    disabled: <Closed disabled />,
    empty: <Open query="Atlantis" />,
    highlighted: <Open highlighted />,
    invalid: <Closed invalid query="Portt" />,
    loading: <Open loading />,
    open: <Open />,
  },
}
