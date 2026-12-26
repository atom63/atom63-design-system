import {
  Select,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectContent,
  SelectSeparator,
  SelectTrigger,
  type SelectTriggerProps,
  SelectValue,
} from '@atom63/ui-react'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'

const HIGHLIGHTED = { 'data-highlighted': '' }
const CURRENCIES = [
  { label: 'US dollar', value: 'usd' },
  { label: 'Euro', value: 'eur' },
  { label: 'Japanese yen', value: 'jpy' },
]

function Closed({
  disabled,
  value = 'usd',
  ...props
}: Omit<SelectTriggerProps, 'value'> & { value?: string | null }) {
  return (
    <Select defaultValue={value} disabled={disabled} items={CURRENCIES}>
      <SelectTrigger aria-label="Currency" {...props}>
        <SelectValue placeholder="Pick a currency" />
      </SelectTrigger>
    </Select>
  )
}

/** The list opens below its trigger, so both stay in view. */
function Open({
  state,
  value: chosen,
}: {
  state?: 'disabled' | 'highlighted'
  value: string | null
}) {
  return (
    <OpenStage height={176}>
      <div className="grid h-44 w-full grid-cols-1 content-start">
        <Select items={CURRENCIES} modal={false} open value={chosen}>
          <SelectTrigger aria-label="Currency">
            <SelectValue placeholder="Pick a currency" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            {CURRENCIES.map(({ label, value }) => (
              <SelectItem
                disabled={state === 'disabled' && value === 'eur'}
                key={value}
                value={value}
                {...(state === 'highlighted' && value === 'eur' ? HIGHLIGHTED : null)}
              >
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </OpenStage>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <OpenStage height={336}>
      <div className="grid h-84 w-full max-w-xs grid-cols-1 content-start">
        <Select items={CURRENCIES} modal={false} open value="usd">
          <SelectTrigger aria-label="Currency">
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            <SelectGroup>
              <SelectGroupLabel>Recent</SelectGroupLabel>
              <SelectItem value="usd">US dollar</SelectItem>
              <SelectItem value="eur">Euro</SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectGroupLabel>Asia</SelectGroupLabel>
              <SelectItem value="jpy">Japanese yen</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </OpenStage>
  ),
  base: <Closed />,
  // The arrows show only while a long list has more to scroll to.
  parts: { 'scroll-down-arrow': null, 'scroll-up-arrow': null },
  stateLayout: 'pair',
  states: {
    disabled: <Closed disabled />,
    'disabled-item': <Open state="disabled" value={null} />,
    'highlighted-item': <Open state="highlighted" value={null} />,
    invalid: <Closed invalid />,
    open: <Open value={null} />,
    placeholder: <Closed value={null} />,
    'selected-item': <Open value="eur" />,
  },
}
