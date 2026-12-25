import {
  Button,
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  Label,
} from '@atom63/ui-react'
import { useState } from 'react'

export default function InputOTPDemo() {
  const [code, setCode] = useState('4820')
  return (
    <div className="grid grid-cols-1 justify-items-center gap-section">
      <div className="grid grid-cols-1 justify-items-center gap-tight text-center">
        <Label className="text-base" htmlFor="sign-in-code">
          Enter your sign-in code
        </Label>
        <p className="text-sm text-pretty text-muted-foreground">
          We sent it to the phone ending in 4182.
        </p>
      </div>
      <InputOTP id="sign-in-code" maxLength={6} onChange={setCode} value={code}>
        <InputOTPGroup>
          <InputOTPSlot index={0} />
          <InputOTPSlot index={1} />
          <InputOTPSlot index={2} />
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          <InputOTPSlot index={3} />
          <InputOTPSlot index={4} />
          <InputOTPSlot index={5} />
        </InputOTPGroup>
      </InputOTP>
      <Button size="sm" tone="muted" variant="ghost">
        Send a new code
      </Button>
    </div>
  )
}
