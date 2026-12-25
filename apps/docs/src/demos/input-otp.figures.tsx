import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@atom63/ui-react'
import type { ComponentFigures } from '../components/figures/figure-types'

const keep = () => undefined

function Code({
  current,
  disabled,
  invalid,
  value = '482',
}: {
  /** The box drawn as the current one: a real one needs the page's focus. */
  current?: number
  disabled?: boolean
  invalid?: boolean
  value?: string
}) {
  return (
    <InputOTP
      aria-invalid={invalid}
      aria-label="Door code"
      value={value}
      disabled={disabled}
      maxLength={4}
      onChange={keep}
    >
      <InputOTPGroup>
        {[0, 1, 2, 3].map(index => (
          <InputOTPSlot data-active={index === current} index={index} key={index} />
        ))}
      </InputOTPGroup>
    </InputOTP>
  )
}

export const figures: ComponentFigures = {
  anatomy: (
    <InputOTP aria-label="Door code" maxLength={4} onChange={keep} value="482">
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
      </InputOTPGroup>
    </InputOTP>
  ),
  anatomyZoom: 2,
  base: <Code />,
  parts: { input: '.a63-InputOTP-input' },
  states: {
    current: <Code current={3} />,
    disabled: <Code disabled value="4820" />,
    invalid: <Code invalid value="4821" />,
  },
}
