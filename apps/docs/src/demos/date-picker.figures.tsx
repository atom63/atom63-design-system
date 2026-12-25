import { DatePicker, type DatePickerSingleProps } from '@atom63/ui-react/calendar'
import { OpenStage } from '../components/figures/demo'
import type { ComponentFigures } from '../components/figures/figure-types'

const JUNE_18 = new Date(2027, 5, 18)

function Due({
  defaultValue = JUNE_18,
  ...props
}: Omit<DatePickerSingleProps, 'mode' | 'value'> & { defaultValue?: Date | null }) {
  return (
    <DatePicker aria-label="Payment due" defaultValue={defaultValue} locale="en-US" {...props} />
  )
}

const OPEN = (
  <OpenStage height={320}>
    <div className="grid h-80 w-full max-w-xs grid-cols-1 content-start">
      <Due open />
    </div>
  </OpenStage>
)

export const figures: ComponentFigures = {
  anatomy: OPEN,
  base: <Due />,
  open: { height: 400, props: { defaultOpen: true } },
  stateLayout: 'pair',
  states: {
    disabled: <Due disabled />,
    invalid: <Due invalid />,
    open: OPEN,
    placeholder: <Due defaultValue={null} />,
  },
}
